"""Recomendación por contenido con TF-IDF y similitud coseno."""
from collections import Counter
from math import log, sqrt

from controllers.videojuego_controller import obtener_videojuegos
from dao.gestion_dao import consultar


def recomendar(id_usuario):
    catalogo = obtener_videojuegos()
    biblioteca = consultar("""
        SELECT b.id_videojuego, coalesce(v.puntuacion, 4) AS puntuacion
        FROM Biblioteca b LEFT JOIN Valoracion v USING(id_usuario,id_videojuego)
        WHERE b.id_usuario=%s
    """, (id_usuario,))
    adquiridos = {fila["id_videojuego"]: fila["puntuacion"] for fila in biblioteca}

    documentos = {
        juego["id_videojuego"]: {f"g:{g}" for g in juego["generos"]} |
                                 {f"e:{e}" for e in juego["etiquetas"]}
        for juego in catalogo
    }
    frecuencia = Counter(palabra for palabras in documentos.values() for palabra in palabras)
    vectores = {
        id_juego: {p: 1 + log((1 + len(catalogo)) / (1 + frecuencia[p])) for p in palabras}
        for id_juego, palabras in documentos.items()
    }
    perfil = Counter()
    for id_juego, puntuacion in adquiridos.items():
        for palabra, peso in vectores.get(id_juego, {}).items():
            perfil[palabra] += peso * max(0, puntuacion - 2)

    def norma(vector):
        return sqrt(sum(peso * peso for peso in vector.values()))

    norma_perfil = norma(perfil)

    def afinidad(juego):
        vector = vectores[juego["id_videojuego"]]
        denominador = norma(vector) * norma_perfil
        return sum(peso * perfil[p] for p, peso in vector.items()) / denominador if denominador else 0

    candidatos = [juego for juego in catalogo if juego["id_videojuego"] not in adquiridos]
    return sorted(candidatos, key=lambda juego: (
        -afinidad(juego), -juego["popularidad"], -juego["valoracion"], juego["id_videojuego"]
    ))[:6], bool(perfil)
