
import logoBabel from "./assets/logos/LogoBabel.png";
import { useEffect, useState } from "react";
import "./App.css";

interface Videojuego {
  id_videojuego: number;
  nombre: string;
  descripcion_corta: string;
  desarrollador: string;
  precio: number;
  es_gratuito: boolean;
}

const API_URL = "http://127.0.0.1:5000/api";

function App() {
  const [videojuegos, setVideojuegos] = useState<Videojuego[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/videojuegos`)
      .then((respuesta) => {
        if (!respuesta.ok) {
          throw new Error("No se pudo conectar con la API");
        }
        return respuesta.json();
      })
      .then((datos) => setVideojuegos(datos.videojuegos))
      .catch(() => setError("No se pudieron cargar los videojuegos."))
      .finally(() => setCargando(false));
  }, []);

  const filtrados = videojuegos.filter((juego) =>
    juego.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="app">
      <header className="navbar">
        <div className="navbar-logo">
          <img src="/LogoBabel.png" alt="BabelGames" />
        </div>

        <nav className="navbar-links">
          <a href="#inicio">Inicio</a>
          <a href="#tienda">Tienda</a>
          <a href="#categorias">Categorías</a>
        </nav>

        <input
          className="buscador"
          type="search"
          placeholder="Buscar videojuegos..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />

        <div className="navbar-actions">
          <button className="btn-carrito">🛒</button>
          <button className="btn-login">Iniciar sesión</button>
          <button className="btn-register">Crear cuenta</button>
        </div>
      </header>

      <main id="inicio">
        <section className="hero">
          <span className="hero-tag">BIENVENIDO A BABELGAMES</span>
          <h1>Tu próxima aventura comienza aquí.</h1>
          <p>
            Explora nuevos mundos, descubre grandes historias
            y encuentra tu próximo videojuego favorito.
          </p>
          <a href="#tienda" className="btn-explorar">
            Explorar videojuegos
          </a>
        </section>

        <section id="tienda" className="tienda">
          <div className="section-header">
            <div>
              <span className="section-tag">NUESTRO CATÁLOGO</span>
              <h2>Explora nuestros videojuegos</h2>
            </div>
            <span className="contador">
              {filtrados.length} videojuegos
            </span>
          </div>

          {cargando && <p className="estado">Cargando videojuegos...</p>}
          {error && <p className="estado error">{error}</p>}

          {!cargando && !error && (
            <div className="grid-videojuegos">
              {filtrados.map((juego) => (
                <article className="tarjeta" key={juego.id_videojuego}>
                  <div className="imagen-placeholder">
                    <span className="placeholder-icon">🎮</span>
                    <span>Insertar imagen</span>
                  </div>

                  <div className="tarjeta-contenido">
                    <p className="desarrollador">
                      {juego.desarrollador}
                    </p>
                    <h3>{juego.nombre}</h3>
                    <p className="descripcion">
                      {juego.descripcion_corta}
                    </p>

                    <div className="tarjeta-footer">
                      <strong className="precio">
                        {juego.es_gratuito
                          ? "GRATIS"
                          : `S/ ${juego.precio.toFixed(2)}`}
                      </strong>
                      <button className="btn-ver">Ver juego</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <p>© 2026 BabelGames S.A.C. — Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}

export default App;
