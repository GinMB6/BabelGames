
from flask import Blueprint, jsonify, g

from dao.biblioteca_dao import obtener_biblioteca
from routes.carrito_routes import requiere_cliente

biblioteca_bp = Blueprint("biblioteca", __name__)


@biblioteca_bp.route("/biblioteca", methods=["GET"])
@requiere_cliente
def listar_biblioteca():
    resultado = obtener_biblioteca(g.id_usuario)

    return jsonify(resultado), 200
