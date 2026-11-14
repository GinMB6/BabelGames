from flask import Blueprint, jsonify
from controllers.videojuego_controller import obtener_videojuegos

videojuego_bp = Blueprint("videojuegos", __name__)


@videojuego_bp.route("/videojuegos", methods=["GET"])
def listar():
    videojuegos = obtener_videojuegos()

    return jsonify({
        "videojuegos": videojuegos
    }), 200