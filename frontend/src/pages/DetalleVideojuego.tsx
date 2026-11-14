
import { useEffect, useState } from "react";

interface Requisitos {
  so: string;
  procesador: string;
  ram: string;
  almacenamiento: string;
  red: string;
}

interface VideojuegoDetalle {
  id_videojuego: number;
  nombre: string;
  descripcion_corta: string;
  descripcion_larga: string;
  desarrollador: string;
  fecha_lanzamiento: string;
  precio: number;
  es_gratuito: boolean;
  portada: string | null;
  banner: string | null;
  requisitos_minimos: Requisitos;
  requisitos_recomendados: Requisitos;
}

interface Props {
  idVideojuego: number;
  volver: () => void;
  agregarCarrito: (id: number) => Promise<void>;
}

function Imagen({
  src,
  alt,
  className
}: {
  src: string | null;
  alt: string;
  className: string;
}) {
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    setFallo(false);
  }, [src]);

  if (!src || fallo) {
    return (
      <div className={`${className} detalle-sin-imagen`}>
        🎮 Imagen pendiente
      </div>
    );
  }

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      onError={() => setFallo(true)}
    />
  );
}

function DetalleVideojuego({
  idVideojuego,
  volver,
  agregarCarrito
}: Props) {
  const [juego, setJuego] = useState<VideojuegoDetalle | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [agregando, setAgregando] = useState(false);

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarDetalle() {
      setCargando(true);
      setError("");
      setJuego(null);

      try {
        const respuesta = await fetch(
          `http://127.0.0.1:5000/api/videojuegos/${idVideojuego}`,
          { signal: controlador.signal }
        );

        if (!respuesta.ok) {
          throw new Error("No se pudo cargar el videojuego");
        }

        const datos = await respuesta.json();
        setJuego(datos.videojuego);
      } catch {
        if (!controlador.signal.aborted) {
          setError("No se pudo cargar el detalle del videojuego.");
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargarDetalle();

    return () => controlador.abort();
  }, [idVideojuego]);

  async function agregar() {
    if (agregando) return;

    setAgregando(true);

    try {
      await agregarCarrito(idVideojuego);
    } finally {
      setAgregando(false);
    }
  }

  return (
    <main className="detalle-pagina">
      <button
        className="detalle-volver"
        type="button"
        onClick={volver}
      >
        ← Volver a la tienda
      </button>

      {cargando && (
        <p className="estado">Cargando videojuego...</p>
      )}

      {error && (
        <p className="estado error">{error}</p>
      )}

      {juego && (
        <>
          <h1>{juego.nombre}</h1>

          <Imagen
            key={`banner-${juego.id_videojuego}`}
            src={juego.banner}
            alt={`Banner de ${juego.nombre}`}
            className="detalle-banner"
          />

          <div className="detalle-columnas">
            <div>
              <h2>Acerca de este juego</h2>

              <p className="detalle-descripcion">
                {juego.descripcion_larga}
              </p>

              <h2>Requisitos del sistema</h2>

              <div className="requisitos-grid">
                {[
                  {
                    titulo: "Mínimos",
                    datos: juego.requisitos_minimos
                  },
                  {
                    titulo: "Recomendados",
                    datos: juego.requisitos_recomendados
                  }
                ].map(({ titulo, datos }) => (
                  <section
                    className="requisitos"
                    key={titulo}
                  >
                    <h3>{titulo}</h3>

                    <p>
                      <strong>SO:</strong> {datos.so}
                    </p>

                    <p>
                      <strong>Procesador:</strong>{" "}
                      {datos.procesador}
                    </p>

                    <p>
                      <strong>RAM:</strong> {datos.ram}
                    </p>

                    <p>
                      <strong>Almacenamiento:</strong>{" "}
                      {datos.almacenamiento}
                    </p>

                    <p>
                      <strong>Red:</strong> {datos.red}
                    </p>
                  </section>
                ))}
              </div>
            </div>

            <aside className="detalle-lateral">
              <Imagen
                key={`portada-${juego.id_videojuego}`}
                src={juego.portada}
                alt={`Portada de ${juego.nombre}`}
                className="detalle-portada"
              />

              <div className="detalle-datos">
                <p>
                  <strong>Desarrollador:</strong>{" "}
                  {juego.desarrollador}
                </p>

                <p>
                  <strong>Lanzamiento:</strong>{" "}
                  {juego.fecha_lanzamiento}
                </p>

                <div className="detalle-compra">
                  <span className="detalle-precio">
                    {juego.es_gratuito
                      ? "GRATIS"
                      : `S/ ${juego.precio.toFixed(2)}`}
                  </span>

                  <button
                    type="button"
                    className="btn-agregar-carrito"
                    disabled={agregando}
                    onClick={agregar}
                  >
                    {agregando
                      ? "Agregando..."
                      : "🛒 Agregar al carrito"}
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </>
      )}
    </main>
  );
}

export default DetalleVideojuego;
