
from decimal import Decimal

from dao.conexion import obtener_conexion


TARJETAS_PRUEBA = {
    "aprobada": "Aprobado",
    "rechazada": "Rechazado"
}


def procesar_compra_simulada(id_usuario, escenario, carrito_verificado=None):
    if escenario not in TARJETAS_PRUEBA:
        return {"estado": "tarjeta_invalida"}

    conexion = obtener_conexion()

    try:
        with conexion.cursor() as cursor:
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
                return {"estado": "usuario_inactivo"}

            cursor.execute(
                """
                SELECT id_carrito
                FROM Carrito
                WHERE id_usuario = %s
                FOR UPDATE
                """,
                (id_usuario,)
            )

            carrito = cursor.fetchone()

            if carrito is None:
                conexion.rollback()
                return {"estado": "vacio"}

            id_carrito = carrito[0]

            cursor.execute(
                """
                SELECT
                    v.id_videojuego,
                    v.nombre,
                    v.precio,
                    v.es_gratuito, v.visible
                FROM Detalle_Carrito dc
                JOIN Videojuego v
                    ON v.id_videojuego = dc.id_videojuego
                WHERE dc.id_carrito = %s
                ORDER BY v.id_videojuego
                """,
                (id_carrito,)
            )

            productos = cursor.fetchall()

            if not productos:
                conexion.rollback()
                return {"estado": "vacio"}

            if carrito_verificado is not None and carrito_verificado != [
                [id_juego, str(precio)] for id_juego, _, precio, _, _ in productos
            ]:
                return {"estado": "carrito_cambio"}

            if not all(producto[4] for producto in productos):
                return {"estado": "carrito_cambio"}

            ids = [producto[0] for producto in productos]

            cursor.execute(
                """
                SELECT v.nombre
                FROM Biblioteca b
                JOIN Videojuego v
                    ON v.id_videojuego = b.id_videojuego
                WHERE b.id_usuario = %s
                  AND b.id_videojuego = ANY(%s)
                LIMIT 1
                """,
                (id_usuario, ids)
            )

            repetido = cursor.fetchone()

            if repetido:
                conexion.rollback()
                return {
                    "estado": "ya_adquirido",
                    "videojuego": repetido[0]
                }

            # Los juegos gratuitos se obtienen por
            # su propio flujo, sin tarjeta.
            if any(
                gratuito or precio <= 0
                for _, _, precio, gratuito, _ in productos
            ):
                conexion.rollback()
                return {"estado": "contiene_gratuitos"}

            total = sum(
                (producto[2] for producto in productos),
                Decimal("0.00")
            )

            # Crear compra pendiente.
            cursor.execute(
                """
                INSERT INTO Compra (
                    id_usuario,
                    total,
                    estado
                )
                VALUES (%s, %s, 'Pendiente')
                RETURNING id_compra
                """,
                (id_usuario, total)
            )

            id_compra = cursor.fetchone()[0]

            for id_juego, _, precio, _, _ in productos:
                cursor.execute(
                    """
                    INSERT INTO Detalle_Compra (
                        id_compra,
                        id_videojuego,
                        precio_unitario
                    )
                    VALUES (%s, %s, %s)
                    """,
                    (id_compra, id_juego, precio)
                )

            resultado_pago = TARJETAS_PRUEBA[escenario]

            cursor.execute(
                """
                INSERT INTO Pago (
                    id_compra,
                    monto,
                    metodo_pago,
                    estado
                )
                VALUES (
                    %s, %s,
                    'Tarjeta ficticia - simulación académica',
                    %s
                )
                """,
                (id_compra, total, resultado_pago)
            )

            if resultado_pago == "Rechazado":
                cursor.execute(
                    """
                    UPDATE Compra
                    SET estado = 'Cancelada'
                    WHERE id_compra = %s
                    """,
                    (id_compra,)
                )

                conexion.commit()

                return {
                    "estado": "rechazada",
                    "id_compra": id_compra
                }

            # Solo una simulación aprobada
            # habilita los juegos en la biblioteca.
            for id_juego, _, _, _, _ in productos:
                cursor.execute(
                    """
                    INSERT INTO Biblioteca (
                        id_usuario,
                        id_videojuego
                    )
                    VALUES (%s, %s)
                    """,
                    (id_usuario, id_juego)
                )

            cursor.execute(
                """
                UPDATE Compra
                SET estado = 'Completada'
                WHERE id_compra = %s
                """,
                (id_compra,)
            )

            cursor.execute(
                """
                DELETE FROM Detalle_Carrito
                WHERE id_carrito = %s
                """,
                (id_carrito,)
            )

            conexion.commit()

            return {
                "estado": "aprobada",
                "id_compra": id_compra,
                "total": float(total),
                "cantidad": len(productos)
            }

    except Exception:
        conexion.rollback()
        raise

    finally:
        conexion.close()
