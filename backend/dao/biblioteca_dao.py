
from dao.conexion import obtener_conexion


def obtener_biblioteca(id_usuario):
    conexion = obtener_conexion()

    try:
        with conexion.cursor() as cursor:
            cursor.execute(
                """
                SELECT
                    b.id_biblioteca,
                    v.id_videojuego,
                    v.nombre,
                    v.desarrollador,
                    b.fecha_adquisicion,
                    b.estado_descarga,
                    (
                        SELECT rm.ruta_archivo
                        FROM Recurso_Multimedia rm
                        WHERE rm.id_videojuego = v.id_videojuego
                          AND LOWER(rm.tipo_recurso) = 'portada'
                        ORDER BY rm.orden, rm.id_recurso
                        LIMIT 1
                    ) AS portada
                FROM Biblioteca b
                INNER JOIN Videojuego v
                    ON v.id_videojuego = b.id_videojuego
                WHERE b.id_usuario = %s
                ORDER BY b.fecha_adquisicion DESC,
                         b.id_biblioteca DESC
                """,
                (id_usuario,)
            )

            filas = cursor.fetchall()

            videojuegos = []

            for fila in filas:
                videojuegos.append({
                    "id_biblioteca": fila[0],
                    "id_videojuego": fila[1],
                    "nombre": fila[2],
                    "desarrollador": fila[3],
                    "fecha_adquisicion": (
                        fila[4].isoformat()
                        if fila[4] else None
                    ),
                    "estado_descarga": fila[5],
                    "portada": fila[6]
                })

            return {
                "videojuegos": videojuegos,
                "total": len(videojuegos)
            }

    finally:
        conexion.close()
