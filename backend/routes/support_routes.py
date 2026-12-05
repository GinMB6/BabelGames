from flask import Blueprint, g, jsonify, request

from dao.support_dao import (
    ESTADOS,
    listar_reclamos_support,
    actualizar_reclamo_support
)

from routes.support_auth import requiere_rol


support_bp = Blueprint("support", __name__)


@support_bp.get("/support/reclamos")
@requiere_rol("Soporte")
def listar():
    pagina = max(1, min(100000, request.args.get("pagina", default=1, type=int)))
    filtro = request.args.get("estado")
    reclamos = listar_reclamos_support(pagina, filtro if filtro in ESTADOS else None)

    return jsonify({
        "reclamos": reclamos[:10], "hay_mas": len(reclamos) > 10
    }), 200


@support_bp.patch("/support/reclamos/<int:id_reclamo>")
@requiere_rol("Soporte")
def actualizar(id_reclamo):
    datos = request.get_json(silent=True) or {}

    estado = datos.get("estado")
    prioridad = datos.get("prioridad")
    respuesta = datos.get("respuesta_soporte")

    if estado is not None and estado not in ESTADOS:
        return jsonify({
            "error": "Estado inválido"
        }), 400

    if prioridad is not None and prioridad not in (
        "Baja",
        "Media",
        "Alta"
    ):
        return jsonify({
            "error": "Prioridad inválida"
        }), 400

    if respuesta is not None:
        if (
            not isinstance(respuesta, str)
            or not 2 <= len(respuesta.strip()) <= 5000
        ):
            return jsonify({
                "error": (
                    "La respuesta debe tener "
                    "entre 2 y 5000 caracteres"
                )
            }), 400

        respuesta = respuesta.strip()

    if (
        estado is None
        and prioridad is None
        and respuesta is None
    ):
        return jsonify({
            "error": "No hay cambios para guardar"
        }), 400

    actualizado = actualizar_reclamo_support(
        id_reclamo,
        g.id_usuario,
        estado,
        prioridad,
        respuesta
    )

    if actualizado == "cerrado":
        return jsonify(error="El reclamo está cerrado y no admite cambios"), 409

    if not actualizado:
        return jsonify({
            "error": "Reclamo no encontrado"
        }), 404

    return jsonify({
        "mensaje": "Reclamo actualizado"
    }), 200