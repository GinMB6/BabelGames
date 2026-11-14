
from flask import Blueprint, request, jsonify
from controllers.auth_controller import registrar, iniciar_sesion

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
