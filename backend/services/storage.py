"""Carga y descarga de evidencias en el bucket privado de Supabase."""
import os
from urllib.parse import quote
from urllib.request import Request, urlopen


def objeto(ruta, metodo, datos=None, tipo=None):
    base = os.environ["SUPABASE_URL"].rstrip("/")
    clave = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    bucket = quote(os.getenv("SUPABASE_EVIDENCIAS_BUCKET", "evidencias-reclamo"), safe="")
    clave_objeto = quote(ruta, safe="/")
    origen = "object/authenticated" if metodo == "GET" else "object"
    cabeceras = {"apikey": clave, "Authorization": f"Bearer {clave}"}
    if tipo:
        cabeceras["Content-Type"] = tipo
    solicitud = Request(f"{base}/storage/v1/{origen}/{bucket}/{clave_objeto}", data=datos,
                        headers=cabeceras, method=metodo)
    with urlopen(solicitud, timeout=10) as respuesta:
        return respuesta.read()
