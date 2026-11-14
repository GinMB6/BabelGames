
from dao.conexion import obtener_conexion


def cambiar_estado_instalacion(id_usuario, id_videojuego, estado):
    if estado not in ("Descargado", "No descargado"):
        return False

    conexion = obtener_conexion()

    try:
        with conexion.cursor() as cursor:
            cursor.execute(
                """
                UPDATE Biblioteca
                SET estado_descarga = %s
                WHERE id_usuario = %s
                  AND id_videojuego = %s
                RETURNING id_biblioteca
                """,
                (estado, id_usuario, id_videojuego)
            )

            actualizado = cursor.fetchone()

        if actualizado is None:
            conexion.rollback()
            return False

        conexion.commit()
        return True

    except Exception:
        conexion.rollback()
        raise

    finally:
        conexion.close()
