from flask import Blueprint, g, jsonify, request

from dao.reclamo_dao import (
    listar_reclamos_cliente,
    crear_reclamo
)

from routes.support_auth import requiere_rol


reclamo_bp = Blueprint("reclamos", __name__)


@reclamo_bp.get("/reclamos")
@requiere_rol("Cliente")
def listar():
    reclamos = listar_reclamos_cliente(
        g.id_usuario
    )

    return jsonify({
        "reclamos": reclamos
    }), 200


@reclamo_bp.post("/reclamos")
@requiere_rol("Cliente")
def crear():
    datos = request.get_json(silent=True) or {}

    asunto = str(
        datos.get("asunto") or ""
    ).strip()

    descripcion = str(
        datos.get("descripcion") or ""
    ).strip()

    if not (
        5 <= len(asunto) <= 150
        and 10 <= len(descripcion) <= 5000
    ):
        return jsonify({
            "error": (
                "Asunto: 5-150 caracteres. "
                "Descripción: 10-5000 caracteres."
            )
        }), 400

    id_videojuego = datos.get("id_videojuego")

    if id_videojuego in ("", None):
        id_videojuego = None

    else:
        try:
            id_videojuego = int(id_videojuego)

            if id_videojuego <= 0:
                raise ValueError()

        except (TypeError, ValueError):
            return jsonify({
                "error": "Videojuego inválido"
            }), 400

    id_reclamo = crear_reclamo(
        g.id_usuario,
        asunto,
        descripcion,
        id_videojuego
    )

    if id_reclamo is None:
        return jsonify({
            "error": (
                "El videojuego no pertenece "
                "a tu biblioteca"
            )
        }), 403

    return jsonify({
        "mensaje": "Reclamo registrado",
        "id_reclamo": id_reclamo
    }), 201