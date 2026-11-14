
import { useEffect, useState } from "react";

interface Producto {
  id_videojuego: number;
  nombre: string;
  precio: number;
  es_gratuito: boolean;
  portada: string | null;
}

interface Props {
  token: string;
  volver: () => void;
}

function Carrito({ token, volver }: Props) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [total, setTotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [eliminando, setEliminando] = useState<number | null>(null);

  async function cargarCarrito(signal?: AbortSignal) {
    const respuesta = await fetch(
      "http://127.0.0.1:5000/api/carrito",
      {
        headers: { Authorization: `Bearer ${token}` },
        signal
      }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(datos.error || "Error al cargar el carrito");
    }

    setProductos(datos.productos);
    setTotal(datos.total);
  }

  useEffect(() => {
    const controlador = new AbortController();

    cargarCarrito(controlador.signal)
      .catch((err) => {
        if (!controlador.signal.aborted) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      });

    return () => controlador.abort();
  }, [token]);

  async function eliminar(id: number) {
    setEliminando(id);
    setError("");

    try {
      const respuesta = await fetch(
        `http://127.0.0.1:5000/api/carrito/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.error || "No se pudo eliminar");
      }

      await cargarCarrito();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setEliminando(null);
    }
  }

  return (
    <main className="carrito-pagina">
      <button className="detalle-volver" onClick={volver}>
        ← Seguir explorando
      </button>

      <h1>Mi carrito</h1>
      <p className="carrito-subtitulo">
        Tus próximas aventuras están aquí.
      </p>

      {cargando && <p>Cargando carrito...</p>}
      {error && <p className="auth-error">{error}</p>}

      {!cargando && productos.length === 0 && !error && (
        <div className="carrito-vacio">
          <h2>Tu carrito está vacío 🛒</h2>
          <p>Explora nuestro catálogo y agrega videojuegos.</p>
          <button className="auth-enviar" onClick={volver}>
            Explorar videojuegos
          </button>
        </div>
      )}

      {productos.length > 0 && (
        <div className="carrito-layout">
          <div className="carrito-productos">
            {productos.map((producto) => (
              <article
                className="carrito-producto"
                key={producto.id_videojuego}
              >
                {producto.portada ? (
                  <img
                    src={producto.portada}
                    alt={producto.nombre}
                  />
                ) : (
                  <div className="carrito-sin-imagen">🎮</div>
                )}

                <div className="carrito-info">
                  <h3>{producto.nombre}</h3>
                  <strong>
                    {producto.es_gratuito
                      ? "GRATIS"
                      : `S/ ${producto.precio.toFixed(2)}`}
                  </strong>
                </div>

                <button
                  className="carrito-eliminar"
                  disabled={eliminando !== null}
                  onClick={() => eliminar(producto.id_videojuego)}
                >
                  {eliminando === producto.id_videojuego
                    ? "Eliminando..."
                    : "Eliminar"}
                </button>
              </article>
            ))}
          </div>

          <aside className="carrito-resumen">
            <h2>Resumen</h2>
            <p>{productos.length} videojuegos</p>
            <div className="carrito-total">
              <span>Total</span>
              <strong>S/ {total.toFixed(2)}</strong>
            </div>
            <p className="carrito-aviso">
              El proceso de compra estará disponible próximamente.
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Carrito;
