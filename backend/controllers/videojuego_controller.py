
from dao.videojuego_dao import (
    listar_videojuegos,
    buscar_videojuego_por_id
)


def obtener_videojuegos():
    videojuegos = listar_videojuegos()
    resultado = []

    for juego in videojuegos:
        resultado.append({
            "id_videojuego": juego[0],
            "nombre": juego[1],
            "descripcion_corta": juego[2],
            "desarrollador": juego[3],
            "fecha_lanzamiento": juego[4].isoformat(),
            "precio": float(juego[5]),
            "es_gratuito": juego[6],
            "portada": juego[7],
            "generos": juego[8],
            "valoracion": float(juego[9]),
            "popularidad": juego[10],
            "etiquetas": juego[11],
            "banner": juego[12]
        })

    return resultado


def obtener_detalle_videojuego(id_videojuego):
    datos = buscar_videojuego_por_id(id_videojuego)

    if datos is None:
        return None

    juego, recursos = datos

    multimedia = [
        {
            "tipo_recurso": recurso[0],
            "ruta_archivo": recurso[1]
        }
        for recurso in recursos
    ]

    def buscar_imagen(tipo):
        return next(
            (
                recurso["ruta_archivo"]
                for recurso in multimedia
                if recurso["tipo_recurso"].lower() == tipo
            ),
            None
        )

    return {
        "id_videojuego": juego[0],
        "nombre": juego[1],
        "descripcion_corta": juego[2],
        "descripcion_larga": juego[3],
        "desarrollador": juego[4],
        "fecha_lanzamiento": juego[5].isoformat(),
        "precio": float(juego[6]),
        "es_gratuito": juego[7],
        "requisitos_minimos": {
            "so": juego[8],
            "procesador": juego[9],
            "ram": juego[10],
            "almacenamiento": juego[11],
            "red": juego[12]
        },
        "requisitos_recomendados": {
            "so": juego[13],
            "procesador": juego[14],
            "ram": juego[15],
            "almacenamiento": juego[16],
            "red": juego[17]
        },
        "portada": buscar_imagen("portada"),
        "banner": buscar_imagen("banner"),
        "multimedia": multimedia
    }
