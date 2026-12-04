
from flask import Blueprint, jsonify, request, g

from dao.carrito_dao import (
    obtener_carrito,
    agregar_al_carrito,
    quitar_del_carrito
)

from routes.support_auth import requiere_rol

carrito_bp = Blueprint("carrito", __name__)


requiere_cliente = requiere_rol("Cliente")

@carrito_bp.route("/carrito", methods=["GET"])
@requiere_cliente
def listar():
    return jsonify(obtener_carrito(g.id_usuario)), 200


@carrito_bp.route("/carrito", methods=["POST"])
@requiere_cliente
def agregar():
    datos = request.get_json(silent=True) or {}

    try:
        id_videojuego = int(datos.get("id_videojuego"))
    except (TypeError, ValueError):
        return jsonify({"error": "Videojuego inválido"}), 400

    resultado = agregar_al_carrito(g.id_usuario, id_videojuego)

    mensajes = {
        "no_existe": ("Videojuego no encontrado", 404),
        "adquirido": ("Ya tienes este juego en tu biblioteca", 409),
        "duplicado": ("Este juego ya está en tu carrito", 409),
        "agregado": ("Videojuego agregado al carrito", 201)
    }

    mensaje, estado = mensajes[resultado]
    return jsonify({"mensaje": mensaje}), estado


@carrito_bp.route(
    "/carrito/<int:id_videojuego>",
    methods=["DELETE"]
)
@requiere_cliente
def quitar(id_videojuego):
    eliminado = quitar_del_carrito(
        g.id_usuario, id_videojuego
    )

    if not eliminado:
        return jsonify({
            "error": "El videojuego no está en tu carrito"
        }), 404

    return jsonify({
        "mensaje": "Videojuego eliminado del carrito"
    }), 200
