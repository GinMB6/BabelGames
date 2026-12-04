
from flask import Blueprint, jsonify, g, request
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


from routes.support_auth import requiere_rol
from services.recomendaciones import recomendar
from contextlib import closing
from dao.conexion import obtener_conexion


@videojuego_bp.get("/recomendaciones")
@requiere_rol("Cliente")
def recomendaciones():
    juegos, personalizado = recomendar(g.id_usuario)
    return jsonify(videojuegos=juegos, personalizado=personalizado)


@videojuego_bp.put("/videojuegos/<int:id_juego>/valoracion")
@requiere_rol("Cliente")
def valorar(id_juego):
    datos = request.get_json(silent=True) or {}
    puntos = datos.get("puntuacion")
    if type(puntos) is not int or not 1 <= puntos <= 5:
        return jsonify(error="Selecciona una puntuación de 1 a 5"), 400
    with closing(obtener_conexion()) as conexion, conexion, conexion.cursor() as cursor:
        cursor.execute("""
            INSERT INTO Valoracion(id_usuario,id_videojuego,puntuacion)
            SELECT id_usuario,id_videojuego,%s FROM Biblioteca
            WHERE id_usuario=%s AND id_videojuego=%s
            ON CONFLICT(id_usuario,id_videojuego) DO UPDATE SET
              puntuacion=EXCLUDED.puntuacion, fecha_valoracion=CURRENT_DATE
        """, (puntos, g.id_usuario, id_juego))
        if not cursor.rowcount:
            return jsonify(error="El juego debe estar en tu biblioteca"), 403
    return jsonify(mensaje="Valoración guardada")
