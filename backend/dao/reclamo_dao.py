from dao.conexion import obtener_conexion


def convertir_reclamo(fila):
    return {
        "id_reclamo": fila[0],
        "id_videojuego": fila[1],
        "videojuego": fila[2],
        "asunto": fila[3],
        "descripcion": fila[4],
        "fecha_reclamo": (
            fila[5].isoformat() if fila[5] else None
        ),
        "estado": fila[6],
        "prioridad": fila[7],
        "respuesta_soporte": fila[8],
        "fecha_respuesta": (
            fila[9].isoformat() if fila[9] else None
        )
    }


def listar_reclamos_cliente(id_usuario):
    conexion = obtener_conexion()

    try:
        with conexion.cursor() as cursor:
            cursor.execute("""
                SELECT
                    r.id_reclamo,
                    r.id_videojuego,
                    v.nombre,
                    r.asunto,
                    r.descripcion,
                    r.fecha_reclamo,
                    r.estado,
                    r.prioridad,
                    r.respuesta_soporte,
                    r.fecha_respuesta
                FROM Reclamo r
                LEFT JOIN Videojuego v
                    ON v.id_videojuego = r.id_videojuego
                WHERE r.id_usuario = %s
                ORDER BY
                    r.fecha_reclamo DESC,
                    r.id_reclamo DESC
            """, (id_usuario,))

            return [
                convertir_reclamo(fila)
                for fila in cursor.fetchall()
            ]

    finally:
        conexion.close()


def crear_reclamo(
    id_usuario,
    asunto,
    descripcion,
    id_videojuego
):
    conexion = obtener_conexion()

    try:
        with conexion.cursor() as cursor:

            if id_videojuego is not None:
                cursor.execute("""
                    SELECT 1
                    FROM Biblioteca
                    WHERE id_usuario = %s
                      AND id_videojuego = %s
                """, (id_usuario, id_videojuego))

                if cursor.fetchone() is None:
                    return None

            cursor.execute("""
                INSERT INTO Reclamo (
                    id_usuario,
                    id_videojuego,
                    asunto,
                    descripcion
                )
                VALUES (%s, %s, %s, %s)
                RETURNING id_reclamo
            """, (
                id_usuario,
                id_videojuego,
                asunto,
                descripcion
            ))

            id_reclamo = cursor.fetchone()[0]

        conexion.commit()
        return id_reclamo

    except Exception:
        conexion.rollback()
        raise

    finally:
        conexion.close()