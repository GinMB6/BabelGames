import os

from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

from routes.videojuego_routes import videojuego_bp
from routes.auth_routes import auth_bp
from routes.carrito_routes import carrito_bp
from routes.biblioteca_routes import biblioteca_bp
from routes.adquisicion_routes import adquisicion_bp
from routes.compra_routes import compra_bp
from routes.reclamo_routes import reclamo_bp
from routes.support_routes import support_bp
from routes.gestion_routes import gestion_bp
from routes.admin_catalogo import admin_catalogo_bp
from services.verificacion import VerificacionError


app = Flask(__name__)

CORS(app, resources={
    r"/api/*": {
        "origins": os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    }
})

app.register_blueprint(
    videojuego_bp,
    url_prefix="/api"
)

app.register_blueprint(
    auth_bp,
    url_prefix="/api/auth"
)

app.register_blueprint(
    carrito_bp,
    url_prefix="/api"
)

app.register_blueprint(
    biblioteca_bp,
    url_prefix="/api"
)

app.register_blueprint(
    adquisicion_bp,
    url_prefix="/api"
)

app.register_blueprint(
    compra_bp,
    url_prefix="/api"
)

app.register_blueprint(
    reclamo_bp,
    url_prefix="/api"
)

app.register_blueprint(
    support_bp,
    url_prefix="/api"
)


app.register_blueprint(gestion_bp, url_prefix="/api")
app.register_blueprint(admin_catalogo_bp, url_prefix="/api")


@app.errorhandler(VerificacionError)
def error_verificacion(error):
    return jsonify(error=str(error)), error.estado


@app.route("/api", methods=["GET"])
def inicio():
    return jsonify({
        "mensaje": "API de BabelGames funcionando correctamente"
    })


if __name__ == "__main__":
    app.run()
