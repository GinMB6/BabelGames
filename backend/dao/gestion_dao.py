from contextlib import closing
from datetime import date
import secrets

from psycopg2.extras import RealDictCursor

from dao.conexion import obtener_conexion


def consultar(sql, parametros=()):
    with closing(obtener_conexion()) as conexion, conexion.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(sql, parametros)
        return cursor.fetchall()


def crear_personal(nombre, correo, rol, responsable=None):
    secuencia, prefijo, formato = (
        ("admin_codigo_seq", "A", "FM0000") if rol == "Administrador"
        else ("soporte_codigo_seq", "T", "FM00000")
    )
    with closing(obtener_conexion()) as conexion, conexion, conexion.cursor() as cursor:
        if responsable is None:
            cursor.execute("SELECT pg_advisory_xact_lock(48178)")
            cursor.execute("SELECT 1 FROM Usuario JOIN Rol USING(id_rol) WHERE nombre_rol='Administrador'")
            if cursor.fetchone():
                raise ValueError("Ya existe un administrador")
        cursor.execute("""
            INSERT INTO Usuario (id_rol,nombre_usuario,correo,contrasena,fecha_nacimiento,
                                 estado_cuenta,activacion_pendiente,codigo_personal)
            SELECT id_rol,%s,%s,%s,%s,false,true,%s || to_char(nextval(%s),%s)
            FROM Rol WHERE nombre_rol=%s RETURNING id_usuario,codigo_personal
        """, (nombre, correo, secrets.token_urlsafe(32), date(1900, 1, 1),
              prefijo, secuencia, formato, rol))
        fila = cursor.fetchone()
        if not fila:
            raise ValueError("Carga los roles antes de crear personal")
        id_usuario, codigo = fila
        cursor.execute("""
            INSERT INTO Auditoria(id_usuario_responsable,accion,descripcion)
            VALUES (%s,'Crear personal',%s)
        """, (responsable or id_usuario, f"Alta de {rol}: {codigo}"))
        return id_usuario, codigo
