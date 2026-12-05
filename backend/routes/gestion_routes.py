import re
from services.estadisticas import obtener_estadisticas
from flask import Blueprint, g, jsonify, request
from psycopg2.errors import UniqueViolation

from dao.gestion_dao import consultar, crear_personal
from routes.support_auth import requiere_rol
from services.notificaciones import Correo, eventos

gestion_bp = Blueprint("gestion", __name__)


def pagina():
    return max(1, min(100000, request.args.get("pagina", default=1, type=int)))


def paginado(sql, parametros=(), clave="registros"):
    actual = pagina()
    filas = consultar(sql + " LIMIT 11 OFFSET %s", (*parametros, (actual - 1) * 10))
    return jsonify({clave: filas[:10], "pagina": actual, "hay_mas": len(filas) > 10})


@gestion_bp.get("/admin/resumen")
@requiere_rol("Administrador")
def resumen():
    return jsonify(obtener_estadisticas())


@gestion_bp.get("/admin/auditoria")
@requiere_rol("Administrador")
def auditoria():
    return paginado("""
        SELECT a.id_auditoria, u.codigo_personal, u.nombre_usuario, r.nombre_rol, a.accion, a.descripcion,
               a.fecha_accion, a.id_reclamo
        FROM Auditoria a JOIN Usuario u ON u.id_usuario=a.id_usuario_responsable
        JOIN Rol r ON r.id_rol=u.id_rol
        ORDER BY a.id_auditoria DESC
    """)


@gestion_bp.post("/admin/personal")
@requiere_rol("Administrador")
def alta_personal():
    datos = request.get_json(silent=True) or {}
    nombre = str(datos.get("nombre") or "").strip()
    correo = str(datos.get("correo") or "").strip().lower()
    rol = datos.get("rol")
    if not 3 <= len(nombre) <= 50 or len(correo) > 254 or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", correo):
        return jsonify(error="Nombre o correo inválido"), 400
    if rol not in ("Administrador", "Soporte"):
        return jsonify(error="Rol inválido"), 400
    try:
        _, codigo = crear_personal(nombre, correo, rol, g.id_usuario)
    except UniqueViolation:
        return jsonify(error="El nombre o correo ya existe"), 409
    enviado = True
    try:
        eventos.publicar(Correo(correo, "Invitación a BabelGames",
                               f"Ingresa con {codigo} en el formulario de inicio de sesión para recibir tu código de activación."))
    except (OSError, KeyError):
        enviado = False
    return jsonify(codigo_personal=codigo, correo_enviado=enviado), 201


@gestion_bp.get("/support/usuarios")
@requiere_rol("Soporte")
def usuarios():
    buscar = request.args.get("buscar", "").strip()[:254]
    return paginado("""
        SELECT u.id_usuario,u.nombre_usuario,u.correo,u.estado_cuenta,u.fecha_registro
        FROM Usuario u JOIN Rol r USING(id_rol)
        WHERE r.nombre_rol='Cliente'
          AND (%s = '' OR strpos(lower(u.nombre_usuario), lower(%s)) > 0
               OR strpos(lower(u.correo), lower(%s)) > 0
               OR u.id_usuario::text = %s)
        ORDER BY u.id_usuario DESC
    """, (buscar, buscar, buscar, buscar))


@gestion_bp.get("/support/usuarios/<int:id_usuario>/movimientos")
@requiere_rol("Soporte")
def movimientos(id_usuario):
    filas = consultar("""
        SELECT 1 FROM Usuario JOIN Rol USING(id_rol) WHERE id_usuario=%s AND nombre_rol='Cliente'
    """, (id_usuario,))
    if not filas:
        return jsonify(error="Cliente no encontrado"), 404
    from contextlib import closing
    from dao.conexion import obtener_conexion
    with closing(obtener_conexion()) as conexion, conexion, conexion.cursor() as cursor:
        cursor.execute("""
            INSERT INTO Auditoria(id_usuario_responsable,accion,descripcion)
            VALUES (%s,'Consultar movimientos',%s)
        """, (g.id_usuario, f"Consulta de movimientos del cliente #{id_usuario}"))
    return paginado("""
        SELECT id_compra,total::float,estado,fecha_compra
        FROM Compra WHERE id_usuario=%s ORDER BY id_compra DESC
    """, (id_usuario,))


@gestion_bp.get("/reclamos/<int:id_reclamo>/historial")
@requiere_rol("Cliente", "Soporte", "Administrador")
def historial(id_reclamo):
    if not consultar("""
        SELECT 1 FROM Reclamo rr WHERE rr.id_reclamo=%s AND (
            rr.id_usuario=%s OR EXISTS (
                SELECT 1 FROM Usuario JOIN Rol USING(id_rol)
                WHERE id_usuario=%s AND nombre_rol IN ('Soporte','Administrador')
            )
        )
    """, (id_reclamo, g.id_usuario, g.id_usuario)):
        return jsonify(error="Reclamo no encontrado"), 404
    return paginado("""
        SELECT fecha_accion,estado_anterior,estado_nuevo FROM Auditoria
        WHERE id_reclamo=%s AND estado_nuevo IS NOT NULL ORDER BY id_auditoria DESC
    """, (id_reclamo,))


@gestion_bp.get("/admin/ventas")
@requiere_rol("Administrador")
def ventas():
    return paginado("""
        SELECT c.id_compra,u.nombre_usuario,c.total::float,c.estado,c.fecha_compra
        FROM Compra c JOIN Usuario u USING(id_usuario) ORDER BY c.id_compra DESC
    """)


@gestion_bp.get("/admin/personal")
@requiere_rol("Administrador")
def personal():
    return paginado("""
        SELECT codigo_personal,nombre_usuario,correo,nombre_rol,
               CASE WHEN activacion_pendiente THEN 'Pendiente de activación'
                    WHEN estado_cuenta THEN 'Activa' ELSE 'Inactiva' END AS estado
        FROM Usuario JOIN Rol USING(id_rol) WHERE nombre_rol IN ('Soporte','Administrador')
        ORDER BY id_usuario DESC
    """)


@gestion_bp.get("/admin/clientes")
@requiere_rol("Administrador")
def clientes_admin():
    buscar = request.args.get("buscar", "").strip()[:254]
    return paginado("""
        SELECT u.id_usuario,u.nombre_usuario,u.correo,u.estado_cuenta,u.fecha_registro
        FROM Usuario u JOIN Rol r USING(id_rol)
        WHERE r.nombre_rol='Cliente'
          AND (%s = '' OR strpos(lower(u.nombre_usuario), lower(%s)) > 0
               OR strpos(lower(u.correo), lower(%s)) > 0
               OR u.id_usuario::text = %s)
        ORDER BY u.id_usuario DESC
    """, (buscar, buscar, buscar, buscar))