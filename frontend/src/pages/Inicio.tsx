
import VideojuegoCard, {
  type Videojuego
} from "../components/VideojuegoCard";

interface InicioProps {
  videojuegos: Videojuego[];
  busqueda: string;
  cargando: boolean;
  error: string;
  verDetalle: (id: number) => void;
}

function Inicio({
  videojuegos,
  busqueda,
  cargando,
  error,
  verDetalle
}: InicioProps) {
  const filtrados = videojuegos.filter((juego) =>
    juego.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <main id="inicio">
      <section className="hero">
        <div className="hero-contenido">
          <span className="hero-tag">
            BIENVENIDO A BABELGAMES
          </span>

          <h1>
            Tu próxima aventura
            <span> comienza aquí.</span>
          </h1>

          <p>
            Explora nuevos mundos, descubre grandes historias
            y encuentra tu próximo videojuego favorito.
          </p>

          <a href="#tienda" className="btn-explorar">
            Explorar videojuegos
          </a>
        </div>
      </section>

      <section id="tienda" className="tienda">
        <div className="section-header">
          <div>
            <span className="section-tag">
              NUESTRO CATÁLOGO
            </span>
            <h2>Explora nuestros videojuegos</h2>
          </div>

          <span className="contador">
            {filtrados.length} videojuegos
          </span>
        </div>

        {cargando && (
          <p className="estado">Cargando videojuegos...</p>
        )}

        {error && (
          <p className="estado error">{error}</p>
        )}

        {!cargando && !error && (
          filtrados.length > 0 ? (
            <div className="grid-videojuegos">
              {filtrados.map((juego) => (
                <VideojuegoCard
                  key={juego.id_videojuego}
                  videojuego={juego}
                  verDetalle={verDetalle}
                />
              ))}
            </div>
          ) : (
            <p className="estado">
              No encontramos videojuegos con ese nombre.
            </p>
          )
        )}
      </section>
    </main>
  );
}

export default Inicio;
