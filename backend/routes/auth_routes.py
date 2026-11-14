
import os

import jwt
from flask import Blueprint, request, jsonify

from controllers.auth_controller import registrar, iniciar_sesion
from dao.usuario_dao import buscar_usuario_por_id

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
