from dao.conexion import obtener_conexion


def listar_videojuegos():
    conexion = obtener_conexion()
    cursor = conexion.cursor()

    try:
        cursor.execute("""
            SELECT
                id_videojuego,
                nombre,
                descripcion_corta,
                desarrollador,
                fecha_lanzamiento,
                precio,
                es_gratuito
            FROM Videojuego
            ORDER BY id_videojuego;
        """)

        videojuegos = cursor.fetchall()

        return videojuegos

    finally:
        cursor.close()
        conexion.close()