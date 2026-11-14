
from flask import Blueprint, jsonify, request, g

from dao.adquisicion_dao import adquirir_videojuego_gratuito
from routes.carrito_routes import requiere_cliente

adquisicion_bp = Blueprint("adquisicion", __name__)


@adquisicion_bp.route(
    "/adquisiciones/gratis",
    methods=["POST"]
)
@requiere_cliente
def adquirir_gratis():
    datos = request.get_json(silent=True) or {}

    try:
        id_videojuego = int(datos.get("id_videojuego"))
    except (TypeError, ValueError):
        return jsonify({
            "error": "Videojuego inválido"
        }), 400

    resultado = adquirir_videojuego_gratuito(
        g.id_usuario,
        id_videojuego
    )

    respuestas = {
        "usuario_inactivo": (
            "La cuenta no está activa", 403
        ),
        "no_existe": (
            "Videojuego no encontrado", 404
        ),
        "no_gratuito": (
            "Este videojuego requiere una compra", 400
        ),
        "adquirido": (
            "Ya tienes este videojuego en tu biblioteca", 409
        ),
        "adquirido_correctamente": (
            "¡Videojuego agregado a tu biblioteca!", 201
        )
    }

    mensaje, estado = respuestas[resultado]

    return jsonify({
        "mensaje": mensaje
    }), estado
