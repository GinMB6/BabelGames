
from flask import Blueprint, jsonify, request, g

from dao.compra_dao import procesar_compra_simulada
from dao.historial_dao import obtener_historial_compras
from routes.carrito_routes import requiere_cliente

compra_bp = Blueprint("compra", __name__)


@compra_bp.route("/compras/historial", methods=["GET"])
@requiere_cliente
def listar_historial():
    resultado = obtener_historial_compras(g.id_usuario)

    return jsonify(resultado), 200


@compra_bp.route("/compras/simular", methods=["POST"])
@requiere_cliente
def realizar_compra():
    datos = request.get_json(silent=True) or {}

    escenario = datos.get("escenario")

    if escenario not in ("aprobada", "rechazada"):
        return jsonify({
            "error": "Tarjeta de prueba no válida"
        }), 400

    resultado = procesar_compra_simulada(
        g.id_usuario,
        escenario
    )

    estado = resultado["estado"]

    if estado == "usuario_inactivo":
        return jsonify({
            "error": "Tu cuenta no está activa"
        }), 403

    if estado == "vacio":
        return jsonify({
            "error": "Tu carrito está vacío"
        }), 400

    if estado == "ya_adquirido":
        return jsonify({
            "error": (
                "Ya tienes el videojuego "
                f"'{resultado['videojuego']}' "
                "en tu biblioteca."
            )
        }), 409

    if estado == "contiene_gratuitos":
        return jsonify({
            "error": (
                "Los juegos gratuitos deben adquirirse "
                "con el botón Obtener gratis."
            )
        }), 400

    if estado == "rechazada":
        return jsonify({
            "mensaje": "Pago de prueba rechazado",
            "id_compra": resultado["id_compra"],
            "simulada": True,
            "aprobada": False
        }), 200

    if estado == "aprobada":
        return jsonify({
            "mensaje": "¡Pago de prueba aprobado!",
            "id_compra": resultado["id_compra"],
            "total": resultado["total"],
            "cantidad": resultado["cantidad"],
            "simulada": True,
            "aprobada": True
        }), 201

    return jsonify({
        "error": "Operación no válida"
    }), 400
