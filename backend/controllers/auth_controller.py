
import os
from datetime import datetime, timedelta, timezone, date

import bcrypt
import jwt
from psycopg2.errors import UniqueViolation

from dao.usuario_dao import buscar_por_correo, registrar_usuario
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

    if "@" not in correo or len(correo) > 254:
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

    try:
        usuario = registrar_usuario(
            nombre, correo, hash_contrasena, fecha
        )
    except UniqueViolation:
        return {"error": "El correo o usuario ya está registrado"}, 409
    except ValueError as error:
        return {"error": str(error)}, 500

    return {
        "mensaje": "Cuenta creada correctamente",
        "usuario": {
            "id_usuario": usuario[0],
            "nombre_usuario": usuario[1],
            "correo": usuario[2],
            "rol": "Cliente"
        },
        "token": generar_token(usuario[0], "Cliente")
    }, 201


def iniciar_sesion(datos):
    correo = str(datos.get("correo") or "").strip().lower()
    contrasena = str(datos.get("contrasena") or "")

    if not correo or not contrasena:
        return {"error": "Ingresa correo y contraseña"}, 400

    usuario = buscar_por_correo(correo)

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

    return {
        "mensaje": "Sesión iniciada",
        "token": generar_token(id_usuario, rol),
        "usuario": {
            "id_usuario": id_usuario,
            "nombre_usuario": nombre,
            "correo": email,
            "rol": rol
        }
    }, 200
