
from contextlib import closing
import os

import jwt
from flask import Blueprint, request, jsonify, g

from controllers.auth_controller import registrar, iniciar_sesion
from dao.usuario_dao import buscar_usuario_por_id
from dao.conexion import obtener_conexion
from routes.support_auth import requiere_rol

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/registro", methods=["POST"])
def registro():
    datos = request.get_json(silent=True) or {}
    respuesta, estado = registrar(datos)

    return jsonify(respuesta), estado


@auth_bp.route("/login", methods=["POST"])
def login():
    datos = request.get_json(silent=True) or {}
    respuesta, estado = iniciar_sesion(datos)

    return jsonify(respuesta), estado


@auth_bp.route("/me", methods=["GET"])
def obtener_sesion():
    encabezado = request.headers.get("Authorization", "")

    if not encabezado.startswith("Bearer "):
        return jsonify({
            "error": "Debes iniciar sesión"
        }), 401

    token = encabezado.removeprefix("Bearer ").strip()

    try:
        datos = jwt.decode(
            token,
            os.environ["JWT_SECRET_KEY"],
            algorithms=["HS256"]
        )

        id_usuario = int(datos["sub"])

    except (jwt.InvalidTokenError, ValueError, KeyError):
        return jsonify({
            "error": "Sesión inválida o vencida"
        }), 401

    usuario = buscar_usuario_por_id(id_usuario)

    if usuario is None:
        return jsonify({
            "error": "El usuario no existe"
        }), 401

    id_usuario, nombre, correo, activo, rol = usuario

    if not activo:
        return jsonify({
            "error": "La cuenta está deshabilitada"
        }), 403

    if datos.get("rol") != rol:
        return jsonify({
            "error": "La sesión ya no es válida"
        }), 401

    return jsonify({
        "usuario": {
            "id_usuario": id_usuario,
            "nombre_usuario": nombre,
            "correo": correo,
            "rol": rol
        }
    }), 200


@auth_bp.post("/verificar")
def verificar():
    import bcrypt

    from controllers.auth_controller import completar_registro, sesion
    from services.verificacion import consumir

    datos = request.get_json(silent=True) or {}
    proposito = datos.get("proposito")
    nueva = str(datos.get("contrasena") or "")
    if proposito == "activacion" and (len(nueva) < 8 or len(nueva.encode()) > 72):
        return jsonify(error="La contraseña debe tener al menos 8 caracteres y hasta 72 bytes"), 400
    if proposito not in ("registro", "login", "activacion"):
        return jsonify(error="Operación inválida"), 400
    contexto, _ = consumir(datos.get("verificacion"), datos.get("codigo"), [proposito])
    if proposito == "registro":
        respuesta, estado = completar_registro(contexto)
        return jsonify(respuesta), estado
    id_usuario = contexto["id_usuario"]
    if proposito == "activacion":
        hash_nuevo = bcrypt.hashpw(nueva.encode(), bcrypt.gensalt()).decode()
        with closing(obtener_conexion()) as conexion, conexion, conexion.cursor() as cursor:
            cursor.execute("""
                UPDATE Usuario SET contrasena=%s, estado_cuenta=true, activacion_pendiente=false
                WHERE id_usuario=%s AND activacion_pendiente
            """, (hash_nuevo, id_usuario))
            if not cursor.rowcount:
                return jsonify(error="La invitación ya no está disponible"), 409
            cursor.execute("""
                INSERT INTO Auditoria(id_usuario_responsable,accion,descripcion)
                VALUES (%s,'Activar cuenta','Activación de cuenta de personal')
            """, (id_usuario,))
    usuario = buscar_usuario_por_id(id_usuario)
    if not usuario or not usuario[3] or (proposito == "login" and usuario[4] != contexto["rol"]):
        return jsonify(error="Cuenta no disponible"), 403
    return jsonify(sesion(*usuario[:3], usuario[4]))



@auth_bp.get("/perfil")
@requiere_rol("Cliente")
def perfil():
    with closing(obtener_conexion()) as conexion, conexion.cursor() as cursor:
        cursor.execute("""
            SELECT telefono,pais,descripcion_perfil FROM Usuario WHERE id_usuario=%s
        """, (g.id_usuario,))
        telefono, pais, descripcion = cursor.fetchone()
    return jsonify(telefono=telefono or "", pais=pais or "", descripcion=descripcion or "")


@auth_bp.patch("/perfil")
@requiere_rol("Cliente")
def actualizar_perfil():
    datos = request.get_json(silent=True) or {}
    telefono = str(datos.get("telefono") or "").strip()
    pais = str(datos.get("pais") or "").strip()
    descripcion = str(datos.get("descripcion") or "").strip()
    if len(telefono) > 20 or len(pais) > 80 or len(descripcion) > 500:
        return jsonify(error="Revisa la longitud de los campos"), 400
    with closing(obtener_conexion()) as conexion, conexion, conexion.cursor() as cursor:
        cursor.execute("""
            UPDATE Usuario SET telefono=%s,pais=%s,descripcion_perfil=%s WHERE id_usuario=%s
        """, (telefono or None, pais or None, descripcion or None, g.id_usuario))
    return jsonify(mensaje="Perfil actualizado")
