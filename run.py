from flask import Flask, render_template;
import os;
from dotenv import load_dotenv;
import psycopg;

load_dotenv();
DATABASE_URL = os.getenv("DATABASE_URL");

conexion = psycopg.connect(DATABASE_URL);

app = Flask(__name__, template_folder="app/templates");

@app.route("/")

def inicio():
    return render_template("index.html");

if __name__ == "__main__":
    app.run();