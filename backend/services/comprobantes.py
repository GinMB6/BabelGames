from io import BytesIO
from xml.sax.saxutils import escape

from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

from dao.gestion_dao import consultar


def comprobante(id_usuario, id_compra):
    filas = consultar("""
        SELECT c.id_compra,c.fecha_compra,c.total,u.nombre_usuario,
               v.nombre,d.precio_unitario
        FROM Compra c JOIN Usuario u USING(id_usuario)
        JOIN Detalle_Compra d USING(id_compra)
        JOIN Videojuego v USING(id_videojuego)
        WHERE c.id_compra=%s AND c.id_usuario=%s AND c.estado='Completada'
        ORDER BY d.id_detalle_compra
    """, (id_compra, id_usuario))
    if not filas:
        return None
    salida = BytesIO()
    estilos = getSampleStyleSheet()
    compra = filas[0]
    lineas = [
        f"Fecha: {compra['fecha_compra']:%d/%m/%Y %H:%M}",
        f"Cliente: {compra['nombre_usuario']}",
        *(f"{fila['nombre']} · S/ {fila['precio_unitario']:.2f}" for fila in filas),
        f"Total: S/ {compra['total']:.2f}",
        "BabelGames S.A.C. · Comprobante académico sin validez tributaria.",
    ]
    contenido = [Paragraph(f"BabelGames · Compra #{id_compra}", estilos["Title"])]
    for linea in lineas:
        contenido.extend([Paragraph(escape(linea), estilos["BodyText"]), Spacer(1, 10)])
    SimpleDocTemplate(salida, title=f"BabelGames - Compra {id_compra}").build(contenido)
    salida.seek(0)
    return salida
