
import os
import json
import time
from io import BytesIO
from urllib.request import Request, urlopen

from PIL import Image
from dotenv import load_dotenv
from dao.conexion import obtener_conexion

load_dotenv()

SUPABASE_URL = os.environ["SUPABASE_URL"].rstrip("/")
CLAVE = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
BUCKET = "videojuego"

JUEGOS = {
    444: 1174180,
    445: 1245620,
    446: 1091500,
    447: 1086940,
    448: 990080,
    449: 2050650,
    450: 292030,
    451: 3240220,
    452: 413150,
    453: 367520,
    454: 1145360,
    455: 588650,
    456: 105600,
    457: 739630,
    458: 289070,
    459: 730,
    460: 570,
    461: 275850,
    462: 381210,
    463: 1172470
}


# Realiza una solicitud HTTP.
def descargar(url):
    solicitud = Request(
        url,
        headers={"User-Agent": "BabelGames/1.0"}
    )

    with urlopen(solicitud, timeout=30) as respuesta:
        return respuesta.read()


# Consulta los recursos disponibles en Steam.
def consultar_steam(app_id):
    url = (
        "https://store.steampowered.com/api/appdetails"
        f"?appids={app_id}&cc=us&l=english"
    )

    respuesta = json.loads(descargar(url))
    resultado = respuesta[str(app_id)]

    if not resultado["success"]:
        raise ValueError("Videojuego no disponible en Steam")

    return resultado["data"]


# Convierte las imágenes a WebP.
def convertir_webp(datos, tipo):
    with Image.open(BytesIO(datos)) as imagen:
        imagen = imagen.convert("RGB")

        if tipo == "portada":
            imagen.thumbnail((600, 900))
        else:
            imagen.thumbnail((1280, 720))

        salida = BytesIO()

        imagen.save(
            salida,
            format="WEBP",
            quality=85,
            method=4
        )

        return salida.getvalue()


# Sube la imagen al bucket público.
def subir_imagen(ruta, datos):
    url = (
        f"{SUPABASE_URL}/storage/v1/object/"
        f"{BUCKET}/{ruta}"
    )

    cabeceras = {
        "apikey": CLAVE,
        "Content-Type": "image/webp",
        "x-upsert": "true"
    }

    # Compatibilidad con claves service_role JWT.
    if not CLAVE.startswith("sb_secret_"):
        cabeceras["Authorization"] = f"Bearer {CLAVE}"

    solicitud = Request(
        url,
        data=datos,
        headers=cabeceras,
        method="POST"
    )

    with urlopen(solicitud, timeout=30) as respuesta:
        respuesta.read()

    return (
        f"{SUPABASE_URL}/storage/v1/object/public/"
        f"{BUCKET}/{ruta}"
    )


# Comprueba si el recurso ya está registrado.
def existe_recurso(cursor, id_juego, tipo, orden):
    cursor.execute(
        """
        SELECT 1
        FROM recurso_multimedia
        WHERE id_videojuego = %s
          AND tipo_recurso = %s
          AND (
              tipo_recurso <> 'captura'
              OR orden = %s
          )
        """,
        (id_juego, tipo, orden)
    )

    return cursor.fetchone() is not None


# Registra la ruta pública en PostgreSQL.
def registrar_recurso(
    cursor, id_juego, tipo, url, orden
):
    cursor.execute(
        """
        INSERT INTO recurso_multimedia (
            id_videojuego,
            tipo_recurso,
            ruta_archivo,
            orden
        )
        VALUES (%s, %s, %s, %s)
        """,
        (id_juego, tipo, url, orden)
    )


# Procesa una imagen individual.
def procesar_imagen(
    conexion, id_juego, tipo, archivo, url, orden
):
    with conexion.cursor() as cursor:

        if existe_recurso(
            cursor, id_juego, tipo, orden
        ):
            print(f"  OMITIDO: {archivo} ya existe")
            return False

        original = descargar(url)
        imagen = convertir_webp(original, tipo)

        ruta = f"{id_juego}/{archivo}"
        url_publica = subir_imagen(ruta, imagen)

        registrar_recurso(
            cursor,
            id_juego,
            tipo,
            url_publica,
            orden
        )

    conexion.commit()

    print(
        f"  OK: {archivo} "
        f"({len(imagen) / 1024:.1f} KB)"
    )

    return True


def main():
    conexion = obtener_conexion()

    cargadas = 0
    errores = 0

    try:
        for id_juego, app_id in JUEGOS.items():

            print(f"\nProcesando videojuego {id_juego}")

            try:
                datos = consultar_steam(app_id)
                print(datos["name"])

                portada = (
                    "https://cdn.cloudflare.steamstatic.com/"
                    f"steam/apps/{app_id}/library_600x900.jpg"
                )

                recursos = [
                    (
                        "portada",
                        "portada.webp",
                        portada,
                        1
                    ),
                    (
                        "banner",
                        "banner.webp",
                        datos["header_image"],
                        2
                    )
                ]

                capturas = datos.get("screenshots", [])[:2]

                for indice, captura in enumerate(
                    capturas, start=1
                ):
                    recursos.append(
                        (
                            "captura",
                            f"captura_{indice}.webp",
                            captura["path_full"],
                            indice + 2
                        )
                    )

                for tipo, archivo, url, orden in recursos:

                    try:
                        if procesar_imagen(
                            conexion,
                            id_juego,
                            tipo,
                            archivo,
                            url,
                            orden
                        ):
                            cargadas += 1

                    except Exception as error:
                        conexion.rollback()
                        errores += 1

                        print(
                            f"  ERROR {archivo}: {error}"
                        )

            except Exception as error:
                conexion.rollback()
                errores += 1
                print(f"ERROR: {error}")

            time.sleep(2)

    finally:
        conexion.close()

    print("\n" + "=" * 45)
    print("CARGA MULTIMEDIA FINALIZADA")
    print(f"Imágenes nuevas: {cargadas}")
    print(f"Errores: {errores}")
    print("=" * 45)


if __name__ == "__main__":
    main()
