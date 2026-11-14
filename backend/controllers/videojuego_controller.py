from dao.videojuego_dao import listar_videojuegos


def obtener_videojuegos():
    videojuegos = listar_videojuegos()

    resultado = []

    for videojuego in videojuegos:
        resultado.append({
            "id_videojuego": videojuego[0],
            "nombre": videojuego[1],
            "descripcion_corta": videojuego[2],
            "desarrollador": videojuego[3],
            "fecha_lanzamiento": videojuego[4].isoformat(),
            "precio": float(videojuego[5]),
            "es_gratuito": videojuego[6]
        })

    return resultado