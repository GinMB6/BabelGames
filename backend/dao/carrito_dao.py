
from dao.conexion import obtener_conexion


def obtener_carrito(id_usuario):
    conexion = obtener_conexion()
    try:
        with conexion.cursor() as cursor:
            cursor.execute("""
                SELECT id_carrito
                FROM Carrito
                WHERE id_usuario = %s
            """, (id_usuario,))
            fila = cursor.fetchone()

            if fila is None:
                return {"productos": [], "total": 0}

            id_carrito = fila[0]

            cursor.execute("""
                SELECT
                    v.id_videojuego,
                    v.nombre,
                    v.precio,
                    v.es_gratuito,
                    (
                        SELECT rm.ruta_archivo
                        FROM Recurso_Multimedia rm
                        WHERE rm.id_videojuego = v.id_videojuego
                          AND LOWER(rm.tipo_recurso) = 'portada'
                        ORDER BY rm.orden, rm.id_recurso
                        LIMIT 1
                    )
                FROM Detalle_Carrito dc
                JOIN Videojuego v
                    ON v.id_videojuego = dc.id_videojuego
                WHERE dc.id_carrito = %s
                ORDER BY dc.id_detalle_carrito
            """, (id_carrito,))

            productos = [
                {
                    "id_videojuego": fila[0],
                    "nombre": fila[1],
                    "precio": float(fila[2]),
                    "es_gratuito": fila[3],
                    "portada": fila[4]
                }
                for fila in cursor.fetchall()
            ]

            total = round(
                sum(p["precio"] for p in productos), 2
            )

            return {"productos": productos, "total": total}
    finally:
        conexion.close()


def agregar_al_carrito(id_usuario, id_videojuego):
    conexion = obtener_conexion()
    try:
        with conexion.cursor() as cursor:
            cursor.execute("""
                SELECT id_videojuego
                FROM Videojuego
                WHERE id_videojuego = %s AND visible
            """, (id_videojuego,))

            if cursor.fetchone() is None:
                return "no_existe"

            cursor.execute("""
                SELECT 1
                FROM Biblioteca
                WHERE id_usuario = %s
                  AND id_videojuego = %s
            """, (id_usuario, id_videojuego))

            if cursor.fetchone():
                return "adquirido"

            cursor.execute("""
                INSERT INTO Carrito (id_usuario)
                VALUES (%s)
                ON CONFLICT (id_usuario) DO NOTHING
            """, (id_usuario,))

            cursor.execute("""
                UPDATE Carrito
                SET estado = 'Activo'
                WHERE id_usuario = %s
                RETURNING id_carrito
            """, (id_usuario,))

            id_carrito = cursor.fetchone()[0]

            cursor.execute("""
                INSERT INTO Detalle_Carrito (
                    id_carrito, id_videojuego
                )
                VALUES (%s, %s)
                ON CONFLICT (id_carrito, id_videojuego)
                DO NOTHING
                RETURNING id_detalle_carrito
            """, (id_carrito, id_videojuego))

            agregado = cursor.fetchone() is not None
            conexion.commit()

            return "agregado" if agregado else "duplicado"
    except Exception:
        conexion.rollback()
        raise
    finally:
        conexion.close()


def quitar_del_carrito(id_usuario, id_videojuego):
    conexion = obtener_conexion()
    try:
        with conexion.cursor() as cursor:
            cursor.execute("""
                DELETE FROM Detalle_Carrito
                WHERE id_videojuego = %s
                  AND id_carrito IN (
                      SELECT id_carrito
                      FROM Carrito
                      WHERE id_usuario = %s
                  )
                RETURNING id_detalle_carrito
            """, (id_videojuego, id_usuario))

            eliminado = cursor.fetchone() is not None
            conexion.commit()
            return eliminado
    except Exception:
        conexion.rollback()
        raise
    finally:
        conexion.close()
