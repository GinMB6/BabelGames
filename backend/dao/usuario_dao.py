
from dao.conexion import obtener_conexion


def buscar_por_correo(correo):
    conexion = obtener_conexion()
    try:
        with conexion.cursor() as cursor:
            cursor.execute("""
                SELECT u.id_usuario, u.nombre_usuario,
                       u.correo, u.contrasena,
                       u.estado_cuenta, r.nombre_rol
                FROM Usuario u
                JOIN Rol r ON r.id_rol = u.id_rol
                WHERE LOWER(u.correo) = LOWER(%s)
            """, (correo,))
            return cursor.fetchone()
    finally:
        conexion.close()


def registrar_usuario(nombre, correo, contrasena, nacimiento):
    conexion = obtener_conexion()
    try:
        with conexion.cursor() as cursor:
            cursor.execute("""
                INSERT INTO Usuario (
                    id_rol, nombre_usuario, correo,
                    contrasena, fecha_nacimiento
                )
                SELECT id_rol, %s, %s, %s, %s
                FROM Rol
                WHERE nombre_rol = 'Cliente'
                RETURNING id_usuario, nombre_usuario, correo
            """, (nombre, correo, contrasena, nacimiento))

            usuario = cursor.fetchone()
            if usuario is None:
                raise ValueError("No existe el rol Cliente")

            conexion.commit()
            return usuario
    except Exception:
        conexion.rollback()
        raise
    finally:
        conexion.close()


def buscar_usuario_por_id(id_usuario):
    conexion = obtener_conexion()

    try:
        with conexion.cursor() as cursor:
            cursor.execute(
                """
                SELECT
                    u.id_usuario,
                    u.nombre_usuario,
                    u.correo,
                    u.estado_cuenta,
                    r.nombre_rol
                FROM Usuario u
                INNER JOIN Rol r
                    ON r.id_rol = u.id_rol
                WHERE u.id_usuario = %s
                """,
                (id_usuario,)
            )

            return cursor.fetchone()

    finally:
        conexion.close()


def buscar_personal(codigo):
    from contextlib import closing
    with closing(obtener_conexion()) as conexion, conexion.cursor() as cursor:
        cursor.execute("""
            SELECT u.id_usuario,u.nombre_usuario,u.correo,u.contrasena,u.estado_cuenta,
                   r.nombre_rol,u.activacion_pendiente
            FROM Usuario u JOIN Rol r USING(id_rol) WHERE u.codigo_personal=%s
        """, (codigo,))
        return cursor.fetchone()
