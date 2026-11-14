import os
from functools import wraps

import jwt
from flask import g, jsonify, request

from dao.conexion import obtener_conexion


def requiere_rol(*roles):
    def decorador(funcion):

        @wraps(funcion)
        def protegida(*args, **kwargs):
            encabezado = request.headers.get(
                "Authorization", ""
            )

            if not encabezado.startswith("Bearer "):
                return jsonify({
                    "error": "Debes iniciar sesión"
                }), 401

            try:
                token = encabezado[7:].strip()

                datos = jwt.decode(
                    token,
                    os.environ["JWT_SECRET_KEY"],
                    algorithms=["HS256"]
                )

                id_usuario = int(datos["sub"])

            except (
                jwt.InvalidTokenError,
                ValueError,
                KeyError
            ):
                return jsonify({
                    "error": "Sesión inválida o vencida"
                }), 401

            conexion = obtener_conexion()

            try:
                with conexion.cursor() as cursor:
                    cursor.execute("""
                        SELECT r.nombre_rol
                        FROM Usuario u
                        INNER JOIN Rol r
                            ON r.id_rol = u.id_rol
                        WHERE u.id_usuario = %s
                          AND u.estado_cuenta = TRUE
                    """, (id_usuario,))

                    fila = cursor.fetchone()

            finally:
                conexion.close()

            if fila is None or fila[0] != datos.get("rol"):
                return jsonify({
                    "error": "Cuenta o sesión no válida"
                }), 401

            if fila[0] not in roles:
                return jsonify({
                    "error": "No tienes permisos para este módulo"
                }), 403

            g.id_usuario = id_usuario

            return funcion(*args, **kwargs)

        return protegida

    return decorador