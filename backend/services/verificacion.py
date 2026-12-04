import hashlib
import hmac
import os
import secrets
from contextlib import closing
from uuid import UUID, uuid4

from psycopg2.extras import Json

from dao.conexion import obtener_conexion
from services.notificaciones import Correo, eventos


class VerificacionError(Exception):
    def __init__(self, mensaje, estado):
        super().__init__(mensaje)
        self.estado = estado


def huella(id_codigo, codigo):
    return hmac.new(
        os.environ["JWT_SECRET_KEY"].encode(),
        f"{id_codigo}:{codigo}".encode(),
        hashlib.sha256,
    ).hexdigest()


def emitir(destino, proposito, datos):
    id_codigo = str(uuid4())
    codigo = f"{secrets.randbelow(1000000):06d}"
    with closing(obtener_conexion()) as conexion, conexion, conexion.cursor() as cursor:
        cursor.execute("SELECT pg_advisory_xact_lock(hashtext(%s))", (destino,))
        cursor.execute("""
            SELECT count(*) FROM Codigo_Verificacion
            WHERE destino=%s AND creado > now() - interval '15 minutes'
        """, (destino,))
        if cursor.fetchone()[0] >= 5:
            raise VerificacionError("Espera unos minutos antes de pedir otro código", 429)
        cursor.execute("""
            INSERT INTO Codigo_Verificacion(id,destino,proposito,huella,datos)
            VALUES (%s,%s,%s,%s,%s)
        """, (id_codigo, destino, proposito, huella(id_codigo, codigo), Json(datos)))
    try:
        eventos.publicar(Correo(destino, "Código de BabelGames", f"Tu código de {proposito} es {codigo}. Vence en 10 minutos."))
    except (OSError, KeyError):
        raise VerificacionError("No se pudo enviar el código. Inténtalo de nuevo.", 503) from None
    return {"verificacion": id_codigo, "proposito": proposito}, 202


def consumir(id_codigo, codigo, propositos, usuario=None):
    try:
        id_codigo = str(UUID(str(id_codigo)))
    except ValueError:
        raise VerificacionError("Solicitud de verificación inválida", 400) from None

    with closing(obtener_conexion()) as conexion, conexion, conexion.cursor() as cursor:
        cursor.execute("""
            SELECT huella, datos, proposito FROM Codigo_Verificacion
            WHERE id=%s AND proposito=ANY(%s) AND vence>now() AND NOT usado AND intentos<5
            FOR UPDATE
        """, (id_codigo, list(propositos)))
        fila = cursor.fetchone()
        if fila and (usuario is None or fila[1].get("id_usuario") == usuario):
            coincide = hmac.compare_digest(fila[0], huella(id_codigo, str(codigo)))
            cursor.execute("""
                UPDATE Codigo_Verificacion SET intentos=intentos+1, usado=%s,
                datos=CASE WHEN %s THEN '{}'::jsonb ELSE datos END
                WHERE id=%s
            """, (coincide, coincide, id_codigo))
            if coincide:
                return fila[1], fila[2]
    raise VerificacionError("Código incorrecto, agotado, usado o vencido", 400)
