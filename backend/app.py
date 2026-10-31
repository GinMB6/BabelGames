from dao.conexion import obtener_conexion

try:
    conexion = obtener_conexion()
    print("✅ Conexión exitosa con PostgreSQL de Supabase")

    cursor = conexion.cursor()
    cursor.execute("SELECT current_database();")

    nombre_bd = cursor.fetchone()[0]
    print(f"📦 Base de datos conectada: {nombre_bd}")

    cursor.close()
    conexion.close()

except Exception as error:
    print("❌ Error al conectar con la base de datos:")
    print(error)