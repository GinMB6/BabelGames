
from flask import Blueprint, jsonify, request, g, current_app, send_file

from dao.compra_dao import procesar_compra_simulada
from dao.historial_dao import obtener_historial_compras
from routes.carrito_routes import requiere_cliente

from dao.gestion_dao import consultar
from dao.usuario_dao import buscar_usuario_por_id
from services.comprobantes import comprobante
from services.notificaciones import Correo, eventos
from services.verificacion import consumir, emitir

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

    contexto, _ = consumir(datos.get("verificacion"), datos.get("codigo"), ["compra"], g.id_usuario)
    escenario = contexto["escenario"]

    if escenario not in ("aprobada", "rechazada"):
        return jsonify({
            "error": "Tarjeta de prueba no válida"
        }), 400

    resultado = procesar_compra_simulada(
        g.id_usuario,
        escenario, contexto["carrito"]
    )

    estado = resultado["estado"]

    if estado == "usuario_inactivo":
        return jsonify({
            "error": "Tu cuenta no está activa"
        }), 403

    if estado == "carrito_cambio":
        return jsonify(error="El carrito cambió. Solicita otro código."), 409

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
        enviado = True
        id_compra = resultado["id_compra"]
        try:
            correo = buscar_usuario_por_id(g.id_usuario)[2]
            eventos.publicar(Correo(correo, f"Compra confirmada #{id_compra}",
                                    f"Total: S/ {resultado['total']:.2f}. Descarga el comprobante en tu perfil."))
        except (OSError, KeyError):
            enviado = False
            current_app.logger.warning("No se entregó la confirmación de la compra %s", id_compra)
        return jsonify({
            "correo_enviado": enviado,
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


@compra_bp.post("/compras/codigo")
@requiere_cliente
def solicitar_codigo():
    datos = request.get_json(silent=True) or {}
    escenario = datos.get("escenario")
    if escenario not in ("aprobada", "rechazada"):
        return jsonify(error="Tarjeta de prueba no válida"), 400
    carrito = consultar("""
        SELECT v.id_videojuego,v.precio::text
        FROM Carrito JOIN Detalle_Carrito USING(id_carrito) JOIN Videojuego v USING(id_videojuego)
        WHERE Carrito.id_usuario=%s ORDER BY v.id_videojuego
    """, (g.id_usuario,))
    if not carrito:
        return jsonify(error="Tu carrito está vacío"), 400
    correo = buscar_usuario_por_id(g.id_usuario)[2]
    respuesta, estado = emitir(correo, "compra", {
        "id_usuario": g.id_usuario, "escenario": escenario,
        "carrito": [[fila["id_videojuego"], fila["precio"]] for fila in carrito],
    })
    return jsonify(respuesta), estado


@compra_bp.get("/compras/<int:id_compra>/comprobante")
@requiere_cliente
def descargar_comprobante(id_compra):
    salida = comprobante(g.id_usuario, id_compra)
    if salida is None:
        return jsonify(error="Comprobante no disponible"), 404
    return send_file(salida, mimetype="application/pdf", as_attachment=True,
                     download_name=f"babelgames-compra-{id_compra}.pdf")
