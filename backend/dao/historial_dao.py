
from dao.conexion import obtener_conexion


def obtener_historial_compras(id_usuario):
    conexion = obtener_conexion()

    try:
        with conexion.cursor() as cursor:
            cursor.execute(
                """
                SELECT
                    c.id_compra,
                    c.fecha_compra,
                    c.total,
                    c.estado,
                    p.metodo_pago,
                    p.estado AS estado_pago
                FROM Compra c
                LEFT JOIN LATERAL (
                    SELECT
                        metodo_pago,
                        estado
                    FROM Pago
                    WHERE id_compra = c.id_compra
                    ORDER BY fecha_pago DESC, id_pago DESC
                    LIMIT 1
                ) p ON TRUE
                WHERE c.id_usuario = %s
                ORDER BY
                    c.fecha_compra DESC,
                    c.id_compra DESC
                """,
                (id_usuario,)
            )

            filas_compras = cursor.fetchall()

            compras = []
            compras_por_id = {}

            for fila in filas_compras:
                compra = {
                    "id_compra": fila[0],
                    "fecha_compra": (
                        fila[1].isoformat()
                        if fila[1] else None
                    ),
                    "total": float(fila[2]),
                    "estado": fila[3],
                    "metodo_pago": (
                        fila[4] or "Adquisición gratuita"
                    ),
                    "estado_pago": (
                        fila[5] or "No requiere pago"
                    ),
                    "videojuegos": []
                }

                compras.append(compra)
                compras_por_id[fila[0]] = compra

            if not compras:
                return {
                    "compras": [],
                    "total": 0
                }

            ids_compras = list(compras_por_id.keys())

            cursor.execute(
                """
                SELECT
                    dc.id_compra,
                    v.id_videojuego,
                    v.nombre,
                    dc.precio_unitario,
                    (
                        SELECT rm.ruta_archivo
                        FROM Recurso_Multimedia rm
                        WHERE rm.id_videojuego = v.id_videojuego
                          AND LOWER(rm.tipo_recurso) = 'portada'
                        ORDER BY
                            rm.orden,
                            rm.id_recurso
                        LIMIT 1
                    ) AS portada
                FROM Detalle_Compra dc
                INNER JOIN Videojuego v
                    ON v.id_videojuego = dc.id_videojuego
                WHERE dc.id_compra = ANY(%s)
                ORDER BY
                    dc.id_compra,
                    dc.id_detalle_compra
                """,
                (ids_compras,)
            )

            for fila in cursor.fetchall():
                id_compra = fila[0]

                compras_por_id[id_compra][
                    "videojuegos"
                ].append({
                    "id_videojuego": fila[1],
                    "nombre": fila[2],
                    "precio_unitario": float(fila[3]),
                    "portada": fila[4]
                })

            return {
                "compras": compras,
                "total": len(compras)
            }

    finally:
        conexion.close()
