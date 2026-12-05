
"""Recomendación por contenido con TF-IDF y similitud coseno."""

import numpy as np

from controllers.videojuego_controller import obtener_videojuegos
from dao.gestion_dao import consultar


def recomendar(id_usuario):
    catalogo = obtener_videojuegos()

    if not catalogo:
        return [], False

    # Obtenemos los juegos adquiridos y sus valoraciones.
    biblioteca = consultar("""
        SELECT b.id_videojuego, coalesce(v.puntuacion, 4) AS puntuacion
        FROM Biblioteca b LEFT JOIN Valoracion v USING(id_usuario,id_videojuego)
        WHERE b.id_usuario=%s
    """, (id_usuario,))

    adquiridos = {
        fila["id_videojuego"]: fila["puntuacion"]
        for fila in biblioteca
    }

    # Representamos cada videojuego mediante sus géneros y etiquetas.
    documentos = [
        {f"g:{g}" for g in juego["generos"]} |
        {f"e:{e}" for e in juego["etiquetas"]}
        for juego in catalogo
    ]

    vocabulario = sorted({
        palabra
        for documento in documentos
        for palabra in documento
    })

    indices = {
        palabra: i
        for i, palabra in enumerate(vocabulario)
    }

    # Creamos una matriz de características con NumPy.
    matriz = np.zeros(
        (len(catalogo), len(vocabulario)),
        dtype=float
    )

    for i, documento in enumerate(documentos):
        for palabra in documento:
            matriz[i, indices[palabra]] = 1.0

    # Calculamos los pesos TF-IDF.
    frecuencia = np.count_nonzero(matriz, axis=0)

    idf = 1 + np.log(
        (1 + len(catalogo)) / (1 + frecuencia)
    )

    vectores = matriz * idf

    # Construimos el perfil de preferencias del usuario.
    perfil = np.zeros(len(vocabulario), dtype=float)

    for i, juego in enumerate(catalogo):
        id_juego = juego["id_videojuego"]

        if id_juego in adquiridos:
            puntuacion = float(adquiridos[id_juego])
            peso = max(0, puntuacion - 2)
            perfil += vectores[i] * peso

    # Calculamos la similitud coseno entre el perfil y cada juego.
    norma_perfil = np.linalg.norm(perfil)
    normas_juegos = np.linalg.norm(vectores, axis=1)

    productos = vectores @ perfil
    denominadores = normas_juegos * norma_perfil

    similitudes = np.divide(
        productos,
        denominadores,
        out=np.zeros(len(catalogo), dtype=float),
        where=denominadores != 0
    )

    afinidades = {
        juego["id_videojuego"]: float(similitudes[i])
        for i, juego in enumerate(catalogo)
    }

    # Excluimos los videojuegos que el usuario ya posee.
    candidatos = [
        juego for juego in catalogo
        if juego["id_videojuego"] not in adquiridos
    ]

    # Ordenamos por afinidad, popularidad y valoración.
    recomendaciones = sorted(
        candidatos,
        key=lambda juego: (
            -afinidades[juego["id_videojuego"]],
            -juego["popularidad"],
            -juego["valoracion"],
            juego["id_videojuego"]
        )
    )[:6]

    return recomendaciones, bool(norma_perfil > 0)
