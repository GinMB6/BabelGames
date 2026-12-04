
import os
import re
from datetime import datetime, timedelta, timezone, date

import bcrypt
import jwt
from psycopg2.errors import UniqueViolation

from dao.usuario_dao import buscar_por_correo, registrar_usuario, buscar_personal
from services.verificacion import emitir
from dotenv import load_dotenv
load_dotenv()

def generar_token(id_usuario, rol):
    secreto = os.getenv("JWT_SECRET_KEY")
    if not secreto:
        raise RuntimeError("Falta JWT_SECRET_KEY en .env")

    return jwt.encode({
        "sub": str(id_usuario),
        "rol": rol,
        "exp": datetime.now(timezone.utc) + timedelta(hours=8)
    }, secreto, algorithm="HS256")


def registrar(datos):
    nombre = str(datos.get("nombre_usuario") or "").strip()
    correo = str(datos.get("correo") or "").strip().lower()
    contrasena = str(datos.get("contrasena") or "")
    nacimiento = str(datos.get("fecha_nacimiento") or "")

    if not nombre or not correo or not nacimiento:
        return {"error": "Completa todos los campos"}, 400

    if len(nombre) < 3 or len(nombre) > 50:
        return {"error": "El usuario debe tener entre 3 y 50 caracteres"}, 400

    if len(correo) > 254 or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", correo):
        return {"error": "Correo electrónico inválido"}, 400

    if len(contrasena) < 8 or len(contrasena.encode("utf-8")) > 72:
        return {"error": "La contraseña debe tener entre 8 y 72 bytes"}, 400

    try:
        fecha = date.fromisoformat(nacimiento)
        if fecha >= date.today():
            return {"error": "Fecha de nacimiento inválida"}, 400
    except ValueError:
        return {"error": "Fecha de nacimiento inválida"}, 400

    hash_contrasena = bcrypt.hashpw(
        contrasena.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")

    return emitir(correo, "registro", {
        "nombre": nombre, "correo": correo, "hash": hash_contrasena,
        "fecha": fecha.isoformat(),
    })


def completar_registro(datos):
    try:
        usuario = registrar_usuario(datos["nombre"], datos["correo"], datos["hash"], datos["fecha"])
    except UniqueViolation:
        return {"error": "El correo o usuario ya está registrado"}, 409
    return sesion(*usuario, "Cliente"), 201


def sesion(id_usuario, nombre, correo, rol):
    return {
        "token": generar_token(id_usuario, rol),
        "usuario": {"id_usuario": id_usuario, "nombre_usuario": nombre, "correo": correo, "rol": rol},
    }


def iniciar_sesion(datos):
    correo = str(datos.get("correo") or "").strip().lower()
    contrasena = str(datos.get("contrasena") or "")

    personal = buscar_personal(correo.upper()) if "@" not in correo else None
    if personal and personal[6]:
        return emitir(personal[2], "activacion", {"id_usuario": personal[0]})

    if not correo or not contrasena or len(contrasena.encode()) > 72:
        return {"error": "Ingresa correo y contraseña"}, 400

    usuario = personal[:6] if personal else buscar_por_correo(correo)

    if usuario is None:
        return {"error": "Credenciales incorrectas"}, 401

    id_usuario, nombre, email, hash_guardado, activo, rol = usuario

    if not activo:
        return {"error": "La cuenta está deshabilitada"}, 403

    try:
        correcta = bcrypt.checkpw(
            contrasena.encode("utf-8"),
            hash_guardado.encode("utf-8")
        )
    except (ValueError, TypeError):
        correcta = False

    if not correcta:
        return {"error": "Credenciales incorrectas"}, 401

    if rol != "Cliente" and not personal:
        return {"error": "Ingresa tu código de personal"}, 401
    return emitir(email, "login", {"id_usuario": id_usuario, "rol": rol})
