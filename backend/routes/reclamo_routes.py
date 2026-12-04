from contextlib import closing
from io import BytesIO
from uuid import uuid4

from flask import current_app, send_file
from werkzeug.utils import secure_filename

from dao.conexion import obtener_conexion
from dao.gestion_dao import consultar
from services.storage import objeto


from flask import Blueprint, g, jsonify, request

from dao.reclamo_dao import (
    listar_reclamos_cliente,
    crear_reclamo
)

from routes.support_auth import requiere_rol


reclamo_bp = Blueprint("reclamos", __name__)


@reclamo_bp.get("/reclamos")
@requiere_rol("Cliente")
def listar():
    reclamos = listar_reclamos_cliente(
        g.id_usuario
    )

    return jsonify({
        "reclamos": reclamos
    }), 200


@reclamo_bp.post("/reclamos")
@requiere_rol("Cliente")
def crear():
    datos = request.get_json(silent=True) or {}

    asunto = str(
        datos.get("asunto") or ""
    ).strip()

    descripcion = str(
        datos.get("descripcion") or ""
    ).strip()

    if not (
        5 <= len(asunto) <= 150
        and 10 <= len(descripcion) <= 5000
    ):
        return jsonify({
            "error": (
                "Asunto: 5-150 caracteres. "
                "Descripción: 10-5000 caracteres."
            )
        }), 400

    id_videojuego = datos.get("id_videojuego")

    if id_videojuego in ("", None):
        id_videojuego = None

    else:
        try:
            id_videojuego = int(id_videojuego)

            if id_videojuego <= 0:
                raise ValueError()

        except (TypeError, ValueError):
            return jsonify({
                "error": "Videojuego inválido"
            }), 400

    id_reclamo = crear_reclamo(
        g.id_usuario,
        asunto,
        descripcion,
        id_videojuego
    )

    if id_reclamo is None:
        return jsonify({
            "error": (
                "El videojuego no pertenece "
                "a tu biblioteca"
            )
        }), 403

    return jsonify({
        "mensaje": "Reclamo registrado",
        "id_reclamo": id_reclamo
    }), 201


def puede_ver(id_reclamo):
    return consultar("""
        SELECT 1 FROM Reclamo r JOIN Usuario u ON u.id_usuario=%s JOIN Rol ro ON ro.id_rol=u.id_rol
        WHERE r.id_reclamo=%s AND (r.id_usuario=u.id_usuario OR ro.nombre_rol IN ('Soporte','Administrador'))
    """, (g.id_usuario, id_reclamo))


@reclamo_bp.get("/reclamos/<int:id_reclamo>/evidencias")
@requiere_rol("Cliente", "Soporte", "Administrador")
def evidencias(id_reclamo):
    if not puede_ver(id_reclamo):
        return jsonify(error="Reclamo no encontrado"), 404
    filas = consultar("""
        SELECT id_evidencia,nombre_archivo FROM Evidencia_Reclamo
        WHERE id_reclamo=%s ORDER BY id_evidencia
    """, (id_reclamo,))
    return jsonify(evidencias=filas)


@reclamo_bp.post("/reclamos/<int:id_reclamo>/evidencias")
@requiere_rol("Cliente")
def cargar_evidencia(id_reclamo):
    request.max_content_length = 5 * 1024 * 1024 + 8192
    if not puede_ver(id_reclamo):
        return jsonify(error="Reclamo no encontrado"), 404
    archivo = request.files.get("archivo")
    if not archivo:
        return jsonify(error="Adjunta una imagen JPG, PNG o un PDF"), 400
    tope = 5 * 1024 * 1024
    contenido = archivo.stream.read(tope + 1)
    if len(contenido) > tope:
        return jsonify(error="El máximo es 5 MB por archivo"), 413
    formatos = (
        (b"%PDF-", "application/pdf", "pdf"),
        (b"\x89PNG\r\n\x1a\n", "image/png", "png"),
        (b"\xff\xd8\xff", "image/jpeg", "jpg"),
    )
    for firma, tipo, extension in formatos:
        if contenido.startswith(firma):
            break
    else:
        return jsonify(error="Solo se admiten imágenes JPG, PNG y PDF"), 400
    nombre = secure_filename(archivo.filename or "").rsplit(".", 1)[0][:235] or "evidencia"
    ruta = f"{id_reclamo}/{uuid4().hex}.{extension}"
    subido = False
    try:
        with closing(obtener_conexion()) as conexion, conexion, conexion.cursor() as cursor:
            cursor.execute("SELECT id_reclamo FROM Reclamo WHERE id_reclamo=%s FOR UPDATE", (id_reclamo,))
            cursor.execute("SELECT count(*) FROM Evidencia_Reclamo WHERE id_reclamo=%s", (id_reclamo,))
            if cursor.fetchone()[0] >= 5:
                return jsonify(error="El reclamo ya contiene cinco evidencias"), 409
            objeto(ruta, "POST", contenido, tipo)
            subido = True
            cursor.execute("""
                INSERT INTO Evidencia_Reclamo(id_reclamo,nombre_archivo,ruta_archivo,tipo_archivo)
                VALUES (%s,%s,%s,%s) RETURNING id_evidencia
            """, (id_reclamo, f"{nombre}.{extension}", ruta, tipo))
            id_evidencia = cursor.fetchone()[0]
    except (OSError, KeyError):
        return jsonify(error="No se pudo acceder al almacenamiento de evidencias"), 503
    except Exception:
        if subido:
            try:
                objeto(ruta, "DELETE")
            except (OSError, KeyError):
                current_app.logger.warning("Evidencia sin registro: %s", ruta)
        raise
    return jsonify(id_evidencia=id_evidencia, nombre_archivo=f"{nombre}.{extension}"), 201


@reclamo_bp.get("/reclamos/<int:id_reclamo>/evidencias/<int:id_evidencia>")
@requiere_rol("Cliente", "Soporte", "Administrador")
def descargar_evidencia(id_reclamo, id_evidencia):
    if not puede_ver(id_reclamo):
        return jsonify(error="Reclamo no encontrado"), 404
    filas = consultar("""
        SELECT nombre_archivo,ruta_archivo,tipo_archivo FROM Evidencia_Reclamo
        WHERE id_reclamo=%s AND id_evidencia=%s
    """, (id_reclamo, id_evidencia))
    if not filas:
        return jsonify(error="Evidencia no encontrada"), 404
    evidencia = filas[0]
    try:
        contenido = objeto(evidencia["ruta_archivo"], "GET")
    except (OSError, KeyError):
        return jsonify(error="No se pudo descargar la evidencia"), 503
    respuesta = send_file(BytesIO(contenido), mimetype=evidencia["tipo_archivo"], as_attachment=True,
                          download_name=evidencia["nombre_archivo"], max_age=0)
    respuesta.headers["Cache-Control"] = "private, no-store"
    return respuesta
