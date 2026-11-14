
import { useEffect, useState } from "react";

interface JuegoBiblioteca {
  id_biblioteca: number;
  id_videojuego: number;
  nombre: string;
  desarrollador: string;
  fecha_adquisicion: string | null;
  estado_descarga: string;
  portada: string | null;
}

interface Props {
  token: string;
  volver: () => void;
  verDetalle: (id: number) => void;
}

function Biblioteca({
  token,
  volver,
  verDetalle
}: Props) {
  const [juegos, setJuegos] = useState<JuegoBiblioteca[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarBiblioteca() {
      setCargando(true);
      setError("");

      try {
        const respuesta = await fetch(
          "http://127.0.0.1:5000/api/biblioteca",
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            signal: controlador.signal
          }
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
          throw new Error(
            datos.error ||
            "No se pudo cargar tu biblioteca"
          );
        }

        if (!controlador.signal.aborted) {
          setJuegos(datos.videojuegos);
        }
      } catch (err) {
        if (!controlador.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Error al cargar la biblioteca"
          );
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargarBiblioteca();

    return () => controlador.abort();
  }, [token]);

  function formatearFecha(fecha: string | null) {
    if (!fecha) return "Fecha no disponible";

    const soloFecha = fecha.slice(0, 10);
    const partes = soloFecha.split("-").map(Number);

    if (partes.length !== 3) return soloFecha;

    const [anio, mes, dia] = partes;

    return new Intl.DateTimeFormat("es-PE", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    }).format(new Date(anio, mes - 1, dia));
  }

  return (
    <main className="biblioteca-pagina">
      <button
        type="button"
        className="detalle-volver"
        onClick={volver}
      >
        ← Volver a la tienda
      </button>

      <div className="biblioteca-encabezado">
        <span className="biblioteca-etiqueta">
          TU COLECCIÓN PERSONAL
        </span>

        <h1>Mi biblioteca</h1>

        <p>
          Todas tus aventuras, en un solo lugar.
        </p>
      </div>

      {cargando && (
        <p className="estado">
          Cargando tu biblioteca...
        </p>
      )}

      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}

      {!cargando && !error && juegos.length === 0 && (
        <div className="biblioteca-vacia">
          <span className="biblioteca-vacia-icono">
            🎮
          </span>

          <h2>Tu biblioteca está vacía</h2>

          <p>
            Los videojuegos que adquieras
            aparecerán aquí.
          </p>

          <button
            type="button"
            className="auth-enviar"
            onClick={volver}
          >
            Explorar videojuegos
          </button>
        </div>
      )}

      {!cargando && !error && juegos.length > 0 && (
        <>
          <p className="biblioteca-contador">
            {juegos.length}{" "}
            {juegos.length === 1
              ? "videojuego adquirido"
              : "videojuegos adquiridos"}
          </p>

          <div className="biblioteca-grid">
            {juegos.map((juego) => (
              <article
                className="biblioteca-tarjeta"
                key={juego.id_biblioteca}
              >
                <div className="biblioteca-imagen">
                  {juego.portada ? (
                    <img
                      src={juego.portada}
                      alt={`Portada de ${juego.nombre}`}
                    />
                  ) : (
                    <div className="biblioteca-sin-imagen">
                      🎮
                    </div>
                  )}
                </div>

                <div className="biblioteca-contenido">
                  <h3>{juego.nombre}</h3>

                  <p className="biblioteca-desarrollador">
                    {juego.desarrollador}
                  </p>

                  <p className="biblioteca-fecha">
                    Adquirido:{" "}
                    {formatearFecha(
                      juego.fecha_adquisicion
                    )}
                  </p>

                  <span className="biblioteca-estado">
                    {juego.estado_descarga}
                  </span>

                  <button
                    type="button"
                    className="biblioteca-ver"
                    onClick={() =>
                      verDetalle(juego.id_videojuego)
                    }
                  >
                    Ver videojuego
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

export default Biblioteca;
