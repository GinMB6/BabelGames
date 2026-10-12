
from app.database import obtener_conexion

try:
    conexion = obtener_conexion()
except Exception as error:
    print("Error al conectar a la base de datos")
    print(error)
else:
    print("Conexión exitosa a la base de datos")
    conexion.close()
