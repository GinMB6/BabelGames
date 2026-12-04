import os

import psycopg2
from config import DB_CONFIG


def obtener_conexion():
    url = os.getenv("DATABASE_URL")
    if url:
        return psycopg2.connect(url, connect_timeout=8)
    return psycopg2.connect(**DB_CONFIG, connect_timeout=8)
