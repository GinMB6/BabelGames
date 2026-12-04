"""Crear la primera cuenta de personal con acceso de administrador."""
import argparse

from dotenv import load_dotenv

from dao.gestion_dao import crear_personal


if __name__ == "__main__":
    load_dotenv()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("nombre")
    parser.add_argument("correo")
    args = parser.parse_args()
    _, codigo = crear_personal(args.nombre.strip(), args.correo.strip().lower(), "Administrador")
    print(f"Código de personal: {codigo}. Inicia sesión con ese código para activar la cuenta.")
