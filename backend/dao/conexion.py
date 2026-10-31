import psycopg2
from config import DB_CONFIG


def obtener_conexion():
    return psycopg2.connect(**DB_CONFIG)