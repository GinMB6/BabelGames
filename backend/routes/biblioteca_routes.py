
from flask import Blueprint, jsonify, g, request

from dao.biblioteca_dao import obtener_biblioteca
from dao.instalacion_dao import cambiar_estado_instalacion
from routes.carrito_routes import requiere_cliente

biblioteca_bp = Blueprint("biblioteca", __name__)


@biblioteca_bp.route("/biblioteca", methods=["GET"])
@requiere_cliente
def listar_biblioteca():
    resultado = obtener_biblioteca(g.id_usuario)
    return jsonify(resultado), 200


@biblioteca_bp.route(
    "/biblioteca/<int:id_videojuego>/instalacion",
    methods=["PATCH"]
)
@requiere_cliente
def actualizar_instalacion(id_videojuego):
    datos = request.get_json(silent=True) or {}
    estado = datos.get("estado_descarga")

    if estado not in ("Descargado", "No descargado"):
        return jsonify({
            "error": "Estado de instalación inválido"
        }), 400

    actualizado = cambiar_estado_instalacion(
        g.id_usuario,
        id_videojuego,
        estado
    )

    if not actualizado:
        return jsonify({
            "error": "Este videojuego no pertenece a tu biblioteca"
        }), 404

    return jsonify({
        "mensaje": "Estado de instalación actualizado",
        "id_videojuego": id_videojuego,
        "estado_descarga": estado
    }), 200
