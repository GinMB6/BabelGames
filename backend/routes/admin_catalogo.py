from contextlib import closing
from datetime import date
from decimal import Decimal, InvalidOperation
from urllib.parse import urlparse

from flask import Blueprint, g, jsonify, request
from psycopg2.errors import UniqueViolation

from dao.conexion import obtener_conexion
from dao.gestion_dao import consultar
from routes.gestion_routes import paginado
from routes.support_auth import requiere_rol

admin_catalogo_bp = Blueprint("admin_catalogo", __name__)

CAMPOS = (
    "nombre", "descripcion_corta", "descripcion_larga", "desarrollador", "fecha_lanzamiento",
    "precio", "so_minimo", "procesador_minimo", "ram_minima", "almacenamiento_minimo",
    "red_minima", "so_recomendado", "procesador_recomendado", "ram_recomendada",
    "almacenamiento_recomendado", "red_recomendada",
)


@admin_catalogo_bp.get("/admin/catalogo")
@requiere_rol("Administrador")
def catalogo():
    return paginado("SELECT id_videojuego,nombre,precio::float,visible FROM Videojuego ORDER BY id_videojuego DESC")


@admin_catalogo_bp.get("/admin/catalogo/<int:id_juego>")
@requiere_rol("Administrador")
def editar(id_juego):
    filas = consultar("""
        SELECT v.*, ARRAY(SELECT c.nombre_ctg FROM Videojuego_Categoria vc JOIN Categoria c USING(id_categoria)
                          WHERE vc.id_videojuego=v.id_videojuego ORDER BY c.nombre_ctg) AS generos,
                    ARRAY(SELECT e.nombre_etq FROM Videojuego_Etiqueta ve JOIN Etiqueta e USING(id_etiqueta)
                          WHERE ve.id_videojuego=v.id_videojuego ORDER BY e.nombre_etq) AS etiquetas
        FROM Videojuego v WHERE id_videojuego=%s
    """, (id_juego,))
    if not filas:
        return jsonify(error="Juego no encontrado"), 404
    juego = filas[0]
    juego["fecha_lanzamiento"] = juego["fecha_lanzamiento"].isoformat()
    juego["recursos"] = consultar("""
        SELECT tipo_recurso,ruta_archivo FROM Recurso_Multimedia WHERE id_videojuego=%s ORDER BY orden,id_recurso
    """, (id_juego,))
    return jsonify(juego)


@admin_catalogo_bp.post("/admin/catalogo")
@admin_catalogo_bp.put("/admin/catalogo/<int:id_juego>")
@requiere_rol("Administrador")
def guardar(id_juego=None):
    datos = request.get_json(silent=True) or {}
    campos = {campo: str(datos.get(campo) or "").strip() for campo in CAMPOS}
    try:
        precio = Decimal(str(datos.get("precio", "")))
        if not precio.is_finite() or not 0 <= precio <= Decimal("99999999.99") or precio != precio.quantize(Decimal("0.01")):
            raise ValueError
        campos["precio"] = precio
        campos["fecha_lanzamiento"] = date.fromisoformat(campos["fecha_lanzamiento"])
    except (ValueError, InvalidOperation):
        return jsonify(error="Fecha o precio inválido"), 400
    if not all(campos[campo] for campo in CAMPOS if campo != "precio") or len(campos["descripcion_corta"]) > 200:
        return jsonify(error="Completa los campos y limita la descripción corta a 200 caracteres"), 400
    recursos = datos.get("recursos", [])
    if not isinstance(recursos, list) or len(recursos) > 20:
        return jsonify(error="Puedes definir hasta 20 recursos"), 400
    for recurso in recursos:
        if not isinstance(recurso, dict) or recurso.get("tipo_recurso") not in ("portada", "banner", "captura"):
            return jsonify(error="Tipo de imagen inválido"), 400
        ruta = recurso.get("ruta_archivo")
        try:
            url = urlparse(ruta) if isinstance(ruta, str) else None
            if not url or url.scheme != "https" or not url.hostname or len(ruta) > 2048:
                raise ValueError
        except ValueError:
            return jsonify(error="Ingresa una URL HTTPS para cada imagen"), 400

    atributos = {}
    for clave in ("generos", "etiquetas"):
        entradas = datos.get(clave, [])
        if not isinstance(entradas, list) or len(entradas) > 20 or any(
            not isinstance(entrada, str) or not 1 <= len(entrada.strip()) <= 80 for entrada in entradas
        ):
            return jsonify(error="Géneros o etiquetas inválidos"), 400
        atributos[clave] = sorted({entrada.strip() for entrada in entradas})

    campos.update(es_gratuito=precio == 0, visible=datos.get("visible") is not False)
    try:
        with closing(obtener_conexion()) as conexion, conexion, conexion.cursor() as cursor:
            if id_juego is None:
                columnas = ",".join(campos)
                marcas = ",".join(["%s"] * len(campos))
                cursor.execute(f"INSERT INTO Videojuego({columnas}) VALUES ({marcas}) RETURNING id_videojuego",
                               tuple(campos.values()))
                id_juego = cursor.fetchone()[0]
            else:
                asignaciones = ",".join(f"{campo}=%s" for campo in campos)
                cursor.execute(f"UPDATE Videojuego SET {asignaciones} WHERE id_videojuego=%s",
                               (*campos.values(), id_juego))
                if not cursor.rowcount:
                    return jsonify(error="Juego no encontrado"), 404
            for clave, tabla, id_campo, nombre, enlace in (
                ("generos", "Categoria", "id_categoria", "nombre_ctg", "Videojuego_Categoria"),
                ("etiquetas", "Etiqueta", "id_etiqueta", "nombre_etq", "Videojuego_Etiqueta"),
            ):
                cursor.execute(f"DELETE FROM {enlace} WHERE id_videojuego=%s", (id_juego,))
                for atributo in atributos[clave]:
                    cursor.execute(f"INSERT INTO {tabla}({nombre}) VALUES (%s) ON CONFLICT DO NOTHING", (atributo,))
                    cursor.execute(f"""
                        INSERT INTO {enlace}(id_videojuego,{id_campo})
                        SELECT %s,{id_campo} FROM {tabla} WHERE {nombre}=%s
                    """, (id_juego, atributo))
            cursor.execute("""
                DELETE FROM Recurso_Multimedia WHERE id_videojuego=%s
                AND lower(tipo_recurso) IN ('portada','banner','captura')
            """, (id_juego,))
            for orden, recurso in enumerate(recursos, start=1):
                cursor.execute("""
                    INSERT INTO Recurso_Multimedia(id_videojuego,tipo_recurso,ruta_archivo,orden)
                    VALUES (%s,%s,%s,%s)
                """, (id_juego, recurso["tipo_recurso"], recurso["ruta_archivo"], orden))
            cursor.execute("""
                INSERT INTO Auditoria(id_usuario_responsable,accion,descripcion)
                VALUES (%s,'Guardar videojuego',%s)
            """, (g.id_usuario, f"Videojuego #{id_juego}: {campos['nombre']}"))
    except UniqueViolation:
        return jsonify(error="Ya existe un videojuego con ese nombre"), 409
    return jsonify(id_videojuego=id_juego)
