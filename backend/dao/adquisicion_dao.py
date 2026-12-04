
from dao.conexion import obtener_conexion


def adquirir_videojuego_gratuito(id_usuario, id_videojuego):
    conexion = obtener_conexion()

    try:
        with conexion.cursor() as cursor:
            # Bloquea el usuario para serializar sus adquisiciones.
            cursor.execute(
                """
                SELECT id_usuario
                FROM Usuario
                WHERE id_usuario = %s
                  AND estado_cuenta = TRUE
                FOR UPDATE
                """,
                (id_usuario,)
            )

            if cursor.fetchone() is None:
                conexion.rollback()
                return "usuario_inactivo"

            # Comprobar que el videojuego existe y es gratuito.
            cursor.execute(
                """
                SELECT es_gratuito, precio
                FROM Videojuego
                WHERE id_videojuego = %s AND visible
                """,
                (id_videojuego,)
            )

            juego = cursor.fetchone()

            if juego is None:
                conexion.rollback()
                return "no_existe"

            es_gratuito, precio = juego

            if not es_gratuito or precio != 0:
                conexion.rollback()
                return "no_gratuito"

            # Evitar adquisiciones duplicadas.
            cursor.execute(
                """
                SELECT 1
                FROM Biblioteca
                WHERE id_usuario = %s
                  AND id_videojuego = %s
                """,
                (id_usuario, id_videojuego)
            )

            if cursor.fetchone():
                conexion.rollback()
                return "adquirido"

            # Registrar la adquisición gratuita.
            cursor.execute(
                """
                INSERT INTO Compra (
                    id_usuario,
                    total,
                    estado
                )
                VALUES (%s, 0, 'Completada')
                RETURNING id_compra
                """,
                (id_usuario,)
            )

            id_compra = cursor.fetchone()[0]

            cursor.execute(
                """
                INSERT INTO Detalle_Compra (
                    id_compra,
                    id_videojuego,
                    precio_unitario
                )
                VALUES (%s, %s, 0)
                """,
                (id_compra, id_videojuego)
            )

            # Incorporar el juego a la biblioteca.
            cursor.execute(
                """
                INSERT INTO Biblioteca (
                    id_usuario,
                    id_videojuego
                )
                VALUES (%s, %s)
                """,
                (id_usuario, id_videojuego)
            )

            # Si estaba en el carrito, retirarlo.
            cursor.execute(
                """
                DELETE FROM Detalle_Carrito
                WHERE id_videojuego = %s
                  AND id_carrito IN (
                      SELECT id_carrito
                      FROM Carrito
                      WHERE id_usuario = %s
                  )
                """,
                (id_videojuego, id_usuario)
            )

            conexion.commit()

            return "adquirido_correctamente"

    except Exception:
        conexion.rollback()
        raise

    finally:
        conexion.close()
