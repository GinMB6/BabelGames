from flask import Flask, jsonify
from flask_cors import CORS
from routes.videojuego_routes import videojuego_bp

app = Flask(__name__)
CORS(app)

app.register_blueprint(videojuego_bp, url_prefix="/api")


@app.route("/api", methods=["GET"])
def inicio():
    return jsonify({
        "mensaje": "API de BabelGames funcionando correctamente"
    })


if __name__ == "__main__":
    app.run(debug=True)