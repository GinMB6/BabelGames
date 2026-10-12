
from dotenv import load_dotenv
import os
import psycopg

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")

def obtener_conexion():
    return psycopg.connect(DATABASE_URL)
