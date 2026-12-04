
from dao.conexion import obtener_conexion


def listar_videojuegos():
    conexion = obtener_conexion()
    cursor = conexion.cursor()

    try:
        cursor.execute("""
            SELECT
                v.id_videojuego,
                v.nombre,
                v.descripcion_corta,
                v.desarrollador,
                v.fecha_lanzamiento,
                v.precio,
                v.es_gratuito,
                (
                    SELECT rm.ruta_archivo
                    FROM Recurso_Multimedia rm
                    WHERE rm.id_videojuego = v.id_videojuego
                      AND LOWER(rm.tipo_recurso) = 'portada'
                    ORDER BY rm.orden, rm.id_recurso
                    LIMIT 1
                ),
                ARRAY(SELECT c.nombre_ctg FROM Videojuego_Categoria vc JOIN Categoria c USING(id_categoria)
                      WHERE vc.id_videojuego=v.id_videojuego ORDER BY c.nombre_ctg),
                COALESCE((SELECT AVG(puntuacion) FROM Valoracion va WHERE va.id_videojuego=v.id_videojuego),0),
                (SELECT COUNT(*) FROM Detalle_Compra d JOIN Compra co USING(id_compra)
                 WHERE d.id_videojuego=v.id_videojuego AND co.estado='Completada' AND d.precio_unitario>0),
                ARRAY(SELECT e.nombre_etq FROM Videojuego_Etiqueta ve JOIN Etiqueta e USING(id_etiqueta)
                      WHERE ve.id_videojuego=v.id_videojuego ORDER BY e.nombre_etq),
                (SELECT ruta_archivo FROM Recurso_Multimedia rm WHERE rm.id_videojuego=v.id_videojuego
                 AND LOWER(rm.tipo_recurso)='banner' ORDER BY rm.orden,rm.id_recurso LIMIT 1)
            FROM Videojuego v
            WHERE v.visible
            ORDER BY v.id_videojuego;
        """)
        return cursor.fetchall()
    finally:
        cursor.close()
        conexion.close()


def buscar_videojuego_por_id(id_videojuego):
    conexion = obtener_conexion()
    cursor = conexion.cursor()

    try:
        cursor.execute("""
            SELECT
                id_videojuego,
                nombre,
                descripcion_corta,
                descripcion_larga,
                desarrollador,
                fecha_lanzamiento,
                precio,
                es_gratuito,
                so_minimo,
                procesador_minimo,
                ram_minima,
                almacenamiento_minimo,
                red_minima,
                so_recomendado,
                procesador_recomendado,
                ram_recomendada,
                almacenamiento_recomendado,
                red_recomendada
            FROM Videojuego
            WHERE id_videojuego = %s;
        """, (id_videojuego,))

        videojuego = cursor.fetchone()

        if videojuego is None:
            return None

        cursor.execute("""
            SELECT tipo_recurso, ruta_archivo
            FROM Recurso_Multimedia
            WHERE id_videojuego = %s
            ORDER BY orden, id_recurso;
        """, (id_videojuego,))

        recursos = cursor.fetchall()

        return videojuego, recursos
    finally:
        cursor.close()
        conexion.close()
