from dao.conexion import obtener_conexion
from dao.reclamo_dao import convertir_reclamo


ESTADOS = (
    "Pendiente",
    "En revisión",
    "Solucionado",
    "Cerrado"
)


def listar_reclamos_support():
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
                    r.fecha_respuesta,
                    u.nombre_usuario,
                    u.correo
                FROM Reclamo r
                INNER JOIN Usuario u
                    ON u.id_usuario = r.id_usuario
                LEFT JOIN Videojuego v
                    ON v.id_videojuego = r.id_videojuego
                ORDER BY
                    CASE r.estado
                        WHEN 'Pendiente' THEN 0
                        WHEN 'En revisión' THEN 1
                        ELSE 2
                    END,
                    r.fecha_reclamo DESC
            """)

            reclamos = []

            for fila in cursor.fetchall():
                reclamo = convertir_reclamo(fila[:10])
                reclamo["cliente"] = fila[10]
                reclamo["correo"] = fila[11]
                reclamos.append(reclamo)

            return reclamos

    finally:
        conexion.close()


def actualizar_reclamo_support(
    id_reclamo,
    id_agente,
    estado,
    prioridad,
    respuesta
):
    conexion = obtener_conexion()

    try:
        with conexion.cursor() as cursor:
            cursor.execute("""
                SELECT
                    estado,
                    prioridad,
                    respuesta_soporte
                FROM Reclamo
                WHERE id_reclamo = %s
                FOR UPDATE
            """, (id_reclamo,))

            anterior = cursor.fetchone()

            if anterior is None:
                conexion.rollback()
                return False

            nuevo_estado = (
                estado if estado is not None
                else anterior[0]
            )

            nueva_prioridad = (
                prioridad if prioridad is not None
                else anterior[1]
            )

            nueva_respuesta = (
                respuesta if respuesta is not None
                else anterior[2]
            )

            cursor.execute("""
                UPDATE Reclamo
                SET
                    estado = %s,
                    prioridad = %s,
                    respuesta_soporte = %s,
                    fecha_respuesta =
                        CASE
                            WHEN %s IS NOT NULL
                            THEN CURRENT_TIMESTAMP
                            ELSE fecha_respuesta
                        END
                WHERE id_reclamo = %s
            """, (
                nuevo_estado,
                nueva_prioridad,
                nueva_respuesta,
                respuesta,
                id_reclamo
            ))

            cursor.execute("""
                INSERT INTO Auditoria (
                    id_usuario_responsable,
                    accion,
                    descripcion,
                    id_reclamo
                )
                VALUES (%s, %s, %s, %s)
            """, (
                id_agente,
                "Actualizar reclamo",
                (
                    f"Estado: {nuevo_estado}; "
                    f"prioridad: {nueva_prioridad}; "
                    f"respuesta actualizada: "
                    f"{respuesta is not None}"
                ),
                id_reclamo
            ))

        conexion.commit()
        return True

    except Exception:
        conexion.rollback()
        raise

    finally:
        conexion.close()