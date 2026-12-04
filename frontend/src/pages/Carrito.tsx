
import { useCallback, useEffect, useState } from "react";
import Checkout from "./Checkout";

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
  abrirBiblioteca: () => void;
}

interface CompraRealizada {
  correo_enviado: boolean;
  id_compra: number;
  total: number;
  cantidad: number;
}

import { API_URL, descargarComprobante } from "../api";

function Carrito({
  token,
  volver,
  abrirBiblioteca
}: Props) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [total, setTotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [eliminando, setEliminando] = useState<number | null>(null);
  const [mostrarCheckout, setMostrarCheckout] = useState(false);
  const [compra, setCompra] = useState<CompraRealizada | null>(null);

  const cargarCarrito = useCallback(async (signal?: AbortSignal) => {
    const respuesta = await fetch(
      `${API_URL}/carrito`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        },
        signal
      }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(
        datos.error || "No se pudo cargar el carrito"
      );
    }

    if (!signal?.aborted) {
      setProductos(datos.productos);
      setTotal(datos.total);
    }
  }, [token]);

  useEffect(() => {
    const controlador = new AbortController();

    Promise.resolve().then(() => cargarCarrito(controlador.signal))
      .catch((err) => {
        if (!controlador.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Error al cargar carrito"
          );
        }
      })
      .finally(() => {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      });

    return () => controlador.abort();
  }, [cargarCarrito]);

  async function eliminar(id: number) {
    if (eliminando !== null) return;

    setEliminando(id);
    setError("");

    try {
      const respuesta = await fetch(
        `${API_URL}/carrito/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.error || "No se pudo eliminar"
        );
      }

      await cargarCarrito();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error al eliminar"
      );
    } finally {
      setEliminando(null);
    }
  }

  if (compra) {
    return (
      <main className="carrito-pagina">
        <div className="compra-exitosa">
          <div className="compra-exitosa-icono">
            ✓
          </div>

          <h1>¡Pago de prueba aprobado!</h1>

          <p>
            Tu compra simulada se registró correctamente.
            Los videojuegos están en tu biblioteca.
          </p>

          <div className="compra-comprobante">
            <p>
              <strong>N.º de compra:</strong>{" "}
              {compra.id_compra}
            </p>

            <p>
              <strong>Videojuegos:</strong>{" "}
              {compra.cantidad}
            </p>

            <p>
              <strong>Total simulado:</strong>{" "}
              S/ {compra.total.toFixed(2)}
            </p>

            <p>
              <strong>Medio de pago:</strong>{" "}
              Tarjeta ficticia
            </p>
          </div>

          <p role="status">{compra.correo_enviado ? "Enviamos la confirmación a tu correo."
            : "No se pudo enviar el correo de confirmación. Tu comprobante está disponible."}</p>
          <button type="button" className="btn-cancelar-compra" onClick={() => {
            descargarComprobante(compra.id_compra, token).catch((err: Error) => setError(err.message));
          }}>Descargar comprobante PDF</button>
          {error && <p role="alert">{error}</p>}

          <p className="compra-aclaracion">
            Comprobante de demostración académica.
            No representa un cobro real.
          </p>

          <button
            type="button"
            className="btn-confirmar-compra"
            onClick={abrirBiblioteca}
          >
            🎮 Ir a mi biblioteca
          </button>

          <button
            type="button"
            className="btn-cancelar-compra"
            onClick={volver}
          >
            Seguir explorando
          </button>
        </div>
      </main>
    );
  }

  if (mostrarCheckout) {
    return (
      <main className="carrito-pagina">
        <Checkout
          token={token}
          total={total}
          cantidad={productos.length}
          cancelar={() => {
            setMostrarCheckout(false);
            setError("");
            setCargando(true);

            cargarCarrito()
              .catch((err) => {
                setError(
                  err instanceof Error
                    ? err.message
                    : "Error al actualizar carrito"
                );
              })
              .finally(() => setCargando(false));
          }}
          compraExitosa={(datos) => {
            setCompra(datos);
            setProductos([]);
            setTotal(0);
            setMostrarCheckout(false);
          }}
        />
      </main>
    );
  }

  return (
    <main className="carrito-pagina">
      <button
        className="detalle-volver"
        type="button"
        onClick={volver}
      >
        ← Seguir explorando
      </button>

      <h1>Mi carrito</h1>

      <p className="carrito-subtitulo">
        Tus próximas aventuras están aquí.
      </p>

      {cargando && (
        <p className="estado">Cargando carrito...</p>
      )}

      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}

      {!cargando &&
        !error &&
        productos.length === 0 && (
          <div className="carrito-vacio">
            <h2>Tu carrito está vacío 🛒</h2>

            <p>
              Explora nuestro catálogo y agrega videojuegos.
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

      {!cargando && productos.length > 0 && (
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
                    alt={`Portada de ${producto.nombre}`}
                  />
                ) : (
                  <div className="carrito-sin-imagen">
                    🎮
                  </div>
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
                  type="button"
                  className="carrito-eliminar"
                  disabled={eliminando !== null}
                  onClick={() =>
                    eliminar(producto.id_videojuego)
                  }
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

            <p>
              {productos.length} videojuegos
            </p>

            <div className="carrito-total">
              <span>Total</span>

              <strong>
                S/ {total.toFixed(2)}
              </strong>
            </div>

            <p className="carrito-aviso">
              Pago simulado exclusivamente con
              tarjetas ficticias de prueba.
            </p>

            <button
              type="button"
              className="btn-confirmar-compra"
              disabled={eliminando !== null}
              onClick={() => {
                setError("");
                setMostrarCheckout(true);
              }}
            >
              💳 Proceder al pago
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Carrito;
