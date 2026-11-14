
from flask import Blueprint, jsonify
from controllers.videojuego_controller import (
    obtener_videojuegos,
    obtener_detalle_videojuego
)

videojuego_bp = Blueprint("videojuegos", __name__)


@videojuego_bp.route("/videojuegos", methods=["GET"])
def listar():
    videojuegos = obtener_videojuegos()
    return jsonify({"videojuegos": videojuegos}), 200


@videojuego_bp.route("/videojuegos/<int:id_videojuego>", methods=["GET"])
def detalle(id_videojuego):
    videojuego = obtener_detalle_videojuego(id_videojuego)

    if videojuego is None:
        return jsonify({
            "error": "Videojuego no encontrado"
        }), 404

    return jsonify({"videojuego": videojuego}), 200
