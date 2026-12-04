"""Pruebas de API con PostgreSQL desechable y correo capturado en memoria."""
from io import BytesIO
import os
from pathlib import Path
import re
import socket
import subprocess
import time
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from app import app
from dao.conexion import obtener_conexion
from dao.gestion_dao import crear_personal
from services.notificaciones import eventos


class BabelGamesIntegracion(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        import pgserver

        cls.directorio = TemporaryDirectory(prefix="babelgames-pg-")
        cls.addClassCleanup(cls.directorio.cleanup)
        binarios = Path(pgserver.__file__).parent / "pginstall" / "bin"
        directorio = Path(cls.directorio.name)
        subprocess.run([binarios / "initdb", "-D", directorio, "-A", "trust",
                        "-U", "postgres", "--no-sync", "--encoding=UTF8"], check=True, capture_output=True)
        with socket.socket() as puerto_libre:
            puerto_libre.bind(("127.0.0.1", 0))
            puerto = puerto_libre.getsockname()[1]
        registro = (directorio / "prueba.log").open("w")
        cls.addClassCleanup(registro.close)
        servidor = subprocess.Popen([
            binarios / "postgres", "-D", directorio, "-h", "127.0.0.1",
            "-p", str(puerto), "-c", "unix_socket_directories=",
        ], stdout=registro, stderr=registro)

        def cerrar():
            if servidor.poll() is None:
                servidor.terminate()
                servidor.wait(timeout=15)

        cls.addClassCleanup(cerrar)
        for _ in range(50):
            if servidor.poll() is not None:
                raise RuntimeError((directorio / "prueba.log").read_text())
            if subprocess.run([binarios / "pg_isready", "-h", "127.0.0.1", "-p", str(puerto)],
                              capture_output=True).returncode == 0:
                break
            time.sleep(0.1)
        entorno = patch.dict(os.environ, {
            "DATABASE_URL": f"postgresql://postgres@127.0.0.1:{puerto}/postgres",
            "JWT_SECRET_KEY": "integracion-solamente-test-secret-no-produccion",
        })
        entorno.start()
        cls.addClassCleanup(entorno.stop)
        carpeta = Path(__file__).resolve().parents[2] / "database"
        conexion = obtener_conexion()
        try:
            with conexion, conexion.cursor() as cursor:
                for archivo in ("schema.sql", "seed.sql", "migrations/001_entrega.sql",
                                "migrations/002_metadatos_catalogo.sql", "migrations/001_entrega.sql"):
                    cursor.execute((carpeta / archivo).read_text(encoding="utf-8-sig"))
        finally:
            conexion.close()

    def setUp(self):
        self.cliente = app.test_client()
        self.correos = []
        correo = patch.object(eventos, "publicar", side_effect=self.correos.append)
        correo.start()
        self.addCleanup(correo.stop)

    def pedir(self, metodo, ruta, estado, datos=None, token=None):
        headers = {"Authorization": f"Bearer {token}"} if token else {}
        respuesta = self.cliente.open(f"/api{ruta}", method=metodo, json=datos, headers=headers)
        self.assertEqual(respuesta.status_code, estado, respuesta.data[:1200])
        return respuesta

    def codigo(self):
        return re.search(r"\b\d{6}\b", self.correos[-1].texto).group()

    def sesion(self, identificador, contrasena=""):
        datos = self.pedir("POST", "/auth/login", 202, {
            "correo": identificador, "contrasena": contrasena,
        }).json
        return self.pedir("POST", "/auth/verificar", 200, {
            **datos, "codigo": self.codigo(), "contrasena": "PersonalClave8",
        }).json["token"]

    def cliente_registrado(self, nombre):
        datos = self.pedir("POST", "/auth/registro", 202, {
            "correo": f"{nombre}@example.org", "nombre_usuario": nombre,
            "contrasena": "ClienteClave8", "fecha_nacimiento": "2000-01-01",
        }).json
        self.pedir("POST", "/auth/verificar", 400, {**datos, "codigo": "algo"})
        correcto = {**datos, "codigo": self.codigo()}
        self.pedir("POST", "/auth/verificar", 201, correcto)
        self.pedir("POST", "/auth/verificar", 400, correcto)
        return self.sesion(f"{nombre}@example.org", "ClienteClave8")

    def comprar(self, token, escenario, esperado):
        datos = self.pedir("POST", "/compras/codigo", 202, {"escenario": escenario}, token).json
        codigo = self.codigo()
        compra = self.pedir("POST", "/compras/simular", esperado, {**datos, "codigo": codigo}, token)
        self.pedir("POST", "/compras/simular", 400, {**datos, "codigo": codigo}, token)
        return compra.json

    def test_01_catalogo_y_metadatos(self):
        catalogo = self.pedir("GET", "/videojuegos", 200).json["videojuegos"]
        self.assertEqual(len(catalogo), 20)
        self.assertTrue(all(juego["generos"] and juego["etiquetas"] for juego in catalogo))
        self.pedir("GET", "/videojuegos/444", 200)

    def test_02_compra_biblioteca_comprobante_y_ml(self):
        token = self.cliente_registrado("comprador")
        catalogo = self.pedir("GET", "/videojuegos", 200).json["videojuegos"]
        gratis = next(j["id_videojuego"] for j in catalogo if j["es_gratuito"])
        self.pedir("POST", "/adquisiciones/gratis", 201, {"id_videojuego": gratis}, token)
        self.pedir("PATCH", f"/biblioteca/{gratis}/instalacion", 200, {"estado_descarga": "Descargado"}, token)
        self.pedir("PUT", f"/videojuegos/{gratis}/valoracion", 200, {"puntuacion": 5}, token)
        recomendaciones = self.pedir("GET", "/recomendaciones", 200, token=token).json
        self.assertTrue(recomendaciones["personalizado"])
        self.assertNotIn(gratis, [j["id_videojuego"] for j in recomendaciones["videojuegos"]])
        self.pedir("POST", "/carrito", 201, {"id_videojuego": 444}, token)
        rechazada = self.comprar(token, "rechazada", 200)
        self.assertFalse(rechazada["aprobada"])
        self.pedir("GET", f"/compras/{rechazada['id_compra']}/comprobante", 404, token=token)
        compra = self.comprar(token, "aprobada", 201)
        self.assertTrue(compra["correo_enviado"])
        self.assertIn("Compra confirmada", self.correos[-1].asunto)
        ruta = f"/compras/{compra['id_compra']}/comprobante"
        self.assertTrue(self.pedir("GET", ruta, 200, token=token).data.startswith(b"%PDF"))
        otro = self.cliente_registrado("otro-cliente")
        self.pedir("GET", ruta, 404, token=otro)
        self.assertEqual(len(self.pedir("GET", "/biblioteca", 200, token=token).json["videojuegos"]), 2)

    def test_03_roles_trazabilidad_y_catalogo_admin(self):
        cliente = self.cliente_registrado("reclamante")
        _, codigo = crear_personal("Admin prueba", "admin@example.org", "Administrador")
        self.assertEqual(codigo, "A0001")
        admin = self.sesion(codigo)
        alta = self.pedir("POST", "/admin/personal", 201, {
            "nombre": "Soporte prueba", "correo": "soporte@example.org", "rol": "Soporte",
        }, admin).json
        self.assertEqual(alta["codigo_personal"], "T00001")
        soporte = self.sesion(alta["codigo_personal"])
        self.pedir("GET", "/admin/auditoria", 403, token=soporte)
        self.pedir("GET", "/support/usuarios", 403, token=cliente)
        usuarios = self.pedir("GET", "/support/usuarios", 200, token=soporte).json
        id_usuario = next(u["id_usuario"] for u in usuarios["registros"] if u["nombre_usuario"] == "reclamante")
        self.pedir("GET", f"/support/usuarios/{id_usuario}/movimientos", 200, token=soporte)
        reclamo = self.pedir("POST", "/reclamos", 201, {
            "asunto": "Problema de prueba", "descripcion": "Descripción con detalles para el equipo de soporte",
        }, cliente).json
        id_reclamo = reclamo["id_reclamo"]
        ruta_evidencias = f"/api/reclamos/{id_reclamo}/evidencias"
        contenido = b"%PDF-evidencia de prueba"
        with patch("routes.reclamo_routes.objeto", side_effect=[b"", contenido]):
            subida = self.cliente.post(ruta_evidencias,
                headers={"Authorization": f"Bearer {cliente}"},
                data={"archivo": (BytesIO(contenido), "evidencia.pdf")})
            self.assertEqual(subida.status_code, 201, subida.data)
            id_evidencia = subida.json["id_evidencia"]
            listado = self.pedir("GET", ruta_evidencias[4:], 200, token=soporte)
            self.assertEqual(listado.json["evidencias"][0]["id_evidencia"], id_evidencia)
            descarga = self.pedir("GET", f"{ruta_evidencias[4:]}/{id_evidencia}", 200, token=soporte)
            self.assertEqual(descarga.data, contenido)
        externo = self.cliente_registrado("cliente-externo")
        self.pedir("GET", f"{ruta_evidencias[4:]}/{id_evidencia}", 404, token=externo)
        self.pedir("GET", "/support/reclamos?pagina=1", 200, token=soporte)
        self.pedir("PATCH", f"/support/reclamos/{id_reclamo}", 200, {"estado": "En revisión"}, soporte)
        historial = self.pedir("GET", f"/reclamos/{id_reclamo}/historial", 200, token=cliente).json
        self.assertEqual(historial["registros"][0]["estado_nuevo"], "En revisión")
        self.assertEqual(historial["registros"][0]["estado_anterior"], "Pendiente")
        auditoria = self.pedir("GET", "/admin/auditoria", 200, token=admin).json
        self.assertIn("Consultar movimientos", [fila["accion"] for fila in auditoria["registros"]])
        self.pedir("GET", "/admin/resumen", 200, token=admin)
        self.pedir("GET", "/admin/ventas", 200, token=admin)
        juego = self.pedir("GET", "/admin/catalogo/444", 200, token=admin).json
        nuevo = {**juego, "nombre": "Juego de prueba", "precio": "0.00", "visible": False}
        resultado = self.pedir("POST", "/admin/catalogo", 200, nuevo, admin).json
        self.assertGreater(resultado["id_videojuego"], 444)
        self.assertTrue(self.pedir("GET", "/admin/catalogo", 200, token=admin).json["hay_mas"])
