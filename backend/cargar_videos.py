import json
import time
from urllib.request import Request, urlopen
from urllib.parse import urlparse
from dao.conexion import obtener_conexion

JUEGOS = dict(zip(range(444, 464), [1174180,1245620,1091500,1086940,990080,2050650,292030,3240220,413150,367520,1145360,588650,105600,739630,289070,730,570,275850,381210,1172470]))


def main():
    conexion = obtener_conexion()
    nuevos = omitidos = errores = 0
    try:
        for juego, app in JUEGOS.items():
            try:
                with conexion.cursor() as cursor:
                    cursor.execute("SELECT 1 FROM recurso_multimedia WHERE id_videojuego=%s AND tipo_recurso='video'", (juego,))
                    existe = cursor.fetchone()
                conexion.commit()
                if existe:
                    omitidos += 1
                    continue
                solicitud = Request(f'https://store.steampowered.com/api/appdetails?appids={app}&cc=us&l=english', headers={'User-Agent':'BabelGames/1.0'})
                with urlopen(solicitud, timeout=30) as respuesta:
                    datos = json.load(respuesta)[str(app)]
                url = None
                for video in datos.get('data', {}).get('movies', []):
                    hls = video.get('hls_h264')
                    if isinstance(hls, str) and urlparse(hls).scheme == 'https' and urlparse(hls).path.endswith('.m3u8'):
                        url = hls
                        break
                    for formato in ('mp4', 'webm'):
                        opciones = video.get(formato) or {}
                        candidata = opciones.get('max') or opciones.get('480')
                        if isinstance(candidata, str) and urlparse(candidata).scheme == 'https':
                            url = candidata
                            break
                    if url:
                        break
                if not url:
                    print(f'{juego}: sin video compatible')
                    omitidos += 1
                    continue
                with conexion.cursor() as cursor:
                    cursor.execute("INSERT INTO recurso_multimedia (id_videojuego,tipo_recurso,ruta_archivo,orden) SELECT %s,'video',%s,5 WHERE NOT EXISTS (SELECT 1 FROM recurso_multimedia WHERE id_videojuego=%s AND tipo_recurso='video')", (juego,url,juego))
                    nuevos += cursor.rowcount
                conexion.commit()
                print(f'{juego}: video registrado')
            except Exception as error:
                conexion.rollback()
                errores += 1
                print(f'{juego}: {type(error).__name__}')
            finally:
                time.sleep(2)
    finally:
        conexion.close()
    print(f'Nuevos: {nuevos} | Omitidos: {omitidos} | Errores: {errores}')


if __name__ == '__main__':
    main()
