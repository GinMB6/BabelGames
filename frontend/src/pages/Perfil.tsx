import ConfiguracionPerfil from "../components/ConfiguracionPerfil";
import Paginacion from "../components/Paginacion";
import { descargarComprobante } from "../api";

import { useEffect, useState } from "react";
import type { UsuarioSesion } from "./Autenticacion";

import { API_URL } from "../api";

type Seccion = "perfil" | "compras" | "configuracion";

interface VideojuegoComprado {
  id_videojuego: number;
  nombre: string;
  precio_unitario: number;
  portada: string | null;
}

interface Compra {
  id_compra: number;
  fecha_compra: string | null;
  total: number;
  estado: string;
  metodo_pago: string;
  estado_pago: string;
  videojuegos: VideojuegoComprado[];
}

interface PerfilProps {
  usuario: UsuarioSesion;
  token: string;
  volver: () => void;
  abrirBiblioteca: () => void;
}

function formatearPrecio(precio: number): string {
  return `S/ ${precio.toFixed(2)}`;
}

function formatearFecha(fecha: string | null): string {
  if (!fecha) {
    return "Fecha no disponible";
  }

  const fechaValida = new Date(fecha);

  if (Number.isNaN(fechaValida.getTime())) {
    return "Fecha no disponible";
  }

  return fechaValida.toLocaleString("es-PE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function Perfil({
  usuario,
  token,
  volver,
  abrirBiblioteca
}: PerfilProps) {
  const [seccion, setSeccion] = useState<Seccion>("perfil");
  const [pagina, setPagina] = useState(1);
  const [compras, setCompras] = useState<Compra[]>([]);
  const [cargandoCompras, setCargandoCompras] = useState(false);
  const [errorCompras, setErrorCompras] = useState("");
  const [compraAbierta, setCompraAbierta] = useState<number | null>(
    null
  );
  const [recargar, setRecargar] = useState(0);

  const inicial = usuario.nombre_usuario
    .charAt(0)
    .toUpperCase();

  useEffect(() => {
    if (seccion !== "compras") {
      return;
    }

    const controlador = new AbortController();

    async function cargarHistorial() {
      setCargandoCompras(true);
      setErrorCompras("");

      try {
        const respuesta = await fetch(
          `${API_URL}/compras/historial`,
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
            "No se pudo cargar el historial de compras"
          );
        }

        if (!controlador.signal.aborted) {
          setCompras(datos.compras);
        }
      } catch (error) {
        if (!controlador.signal.aborted) {
          setErrorCompras(
            error instanceof Error
              ? error.message
              : "Error al consultar las compras"
          );
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargandoCompras(false);
        }
      }
    }

    cargarHistorial();

    return () => controlador.abort();
  }, [seccion, token, recargar]);

  return (
    <main className="perfil-pagina">
      <div className="perfil-contenedor">
        <button
          type="button"
          className="perfil-volver"
          onClick={volver}
        >
          ← Volver a la tienda
        </button>

        <section className="perfil-encabezado">
          <div className="perfil-avatar">
            {inicial}
          </div>

          <div className="perfil-identidad">
            <span className="perfil-etiqueta">
              MI CUENTA
            </span>

            <h1>{usuario.nombre_usuario}</h1>
            <p>{usuario.correo}</p>

            <span className="perfil-estado">
              ● Cuenta activa
            </span>
          </div>
        </section>

        <div className="perfil-layout">
          <aside className="perfil-menu">
            <h2>Mi cuenta</h2>

            <button
              type="button"
              className={
                seccion === "perfil"
                  ? "perfil-menu-item activo"
                  : "perfil-menu-item"
              }
              onClick={() => setSeccion("perfil")}
            >
              👤 Mi perfil
            </button>

            <button
              type="button"
              className={
                seccion === "compras"
                  ? "perfil-menu-item activo"
                  : "perfil-menu-item"
              }
              onClick={() => setSeccion("compras")}
            >
              🛍️ Mis compras
            </button>

            <button
              type="button"
              className={
                seccion === "configuracion"
                  ? "perfil-menu-item activo"
                  : "perfil-menu-item"
              }
              onClick={() => setSeccion("configuracion")}
            >
              ⚙️ Configuración
            </button>

            <div className="perfil-menu-separador" />

            <button
              type="button"
              className="perfil-menu-item"
              onClick={abrirBiblioteca}
            >
              🎮 Mi biblioteca
            </button>
          </aside>

          <section className="perfil-panel">
            {seccion === "perfil" && (
              <>
                <div className="perfil-panel-titulo">
                  <h2>Información personal</h2>
                  <p>
                    Consulta los datos principales
                    de tu cuenta de BabelGames.
                  </p>
                </div>

                <div className="perfil-datos">
                  <div className="perfil-dato">
                    <span>Nombre de usuario</span>
                    <strong>{usuario.nombre_usuario}</strong>
                  </div>

                  <div className="perfil-dato">
                    <span>Correo electrónico</span>
                    <strong>{usuario.correo}</strong>
                  </div>

                  <div className="perfil-dato">
                    <span>Tipo de cuenta</span>
                    <strong>{usuario.rol}</strong>
                  </div>

                  <div className="perfil-dato">
                    <span>Estado de la cuenta</span>
                    <strong className="perfil-texto-verde">
                      Activa
                    </strong>
                  </div>
                </div>

                <div className="perfil-destacado">
                  <div>
                    <h3>Tu colección de videojuegos</h3>
                    <p>
                      Accede a todos los juegos que
                      has adquirido en BabelGames.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={abrirBiblioteca}
                  >
                    Ir a mi biblioteca
                  </button>
                </div>
              </>
            )}

            {seccion === "compras" && (
              <>
                <div className="perfil-panel-titulo">
                  <h2>Historial de compras</h2>
                  <p>
                    Consulta tus compras, adquisiciones
                    gratuitas y pagos simulados.
                  </p>
                </div>

                {cargandoCompras && (
                  <p className="historial-informacion">
                    Cargando tus compras...
                  </p>
                )}

                {!cargandoCompras && errorCompras && (
                  <div className="historial-error">
                    <p>{errorCompras}</p>

                    <button
                      type="button"
                      onClick={() => setRecargar(
                        (valor) => valor + 1
                      )}
                    >
                      Reintentar
                    </button>
                  </div>
                )}

                {!cargandoCompras &&
                  !errorCompras &&
                  compras.length === 0 && (
                    <div className="perfil-vacio">
                      <span className="perfil-vacio-icono">
                        🛍️
                      </span>

                      <h3>Aún no tienes compras registradas</h3>

                      <p>
                        Cuando adquieras un videojuego,
                        aparecerá aquí.
                      </p>
                    </div>
                  )}

                {!cargandoCompras &&
                  !errorCompras &&
                  compras.length > 0 && (
                    <div className="historial-lista">
                      <div className="historial-resumen">
                        <strong>
                          {compras.length}
                          {compras.length === 1
                            ? " compra registrada"
                            : " compras registradas"}
                        </strong>

                        <button
                          type="button"
                          onClick={() => setRecargar(
                            (valor) => valor + 1
                          )}
                        >
                          ↻ Actualizar
                        </button>
                      </div>

                      <Paginacion pagina={pagina} hayMas={compras.length > pagina * 10} cambiar={setPagina} />
                      {compras.slice((pagina - 1) * 10, pagina * 10).map((compra) => {
                        const abierta =
                          compraAbierta === compra.id_compra;

                        const gratuita =
                          compra.total === 0;

                        const completada =
                          compra.estado === "Completada";

                        return (
                          <article
                            className="historial-compra"
                            key={compra.id_compra}
                          >
                            <div className="historial-compra-cabecera">
                              <div>
                                <h3>
                                  Compra #{compra.id_compra}
                                </h3>

                                <p>
                                  {formatearFecha(
                                    compra.fecha_compra
                                  )}
                                </p>
                              </div>

                              <span
                                className={
                                  completada
                                    ? "historial-estado completada"
                                    : "historial-estado cancelada"
                                }
                              >
                                {compra.estado}
                              </span>
                            </div>

                            <div className="historial-compra-resumen">
                              <div>
                                <span>Importe</span>
                                <strong>
                                  {formatearPrecio(
                                    compra.total
                                  )}
                                </strong>
                              </div>

                              <div>
                                <span>Videojuegos</span>
                                <strong>
                                  {compra.videojuegos.length}
                                </strong>
                              </div>

                              <div>
                                <span>Tipo</span>
                                <strong>
                                  {gratuita
                                    ? "Gratuita"
                                    : "Pago simulado"}
                                </strong>
                              </div>
                            </div>

                            <button
                              type="button"
                              className="historial-ver-detalle"
                              aria-expanded={abierta}
                              onClick={() =>
                                setCompraAbierta(
                                  abierta
                                    ? null
                                    : compra.id_compra
                                )
                              }
                            >
                              {abierta
                                ? "Ocultar detalles ▲"
                                : "Ver detalles ▼"}
                            </button>

                            {abierta && (
                              <div className="historial-detalle">
                                {compra.estado === "Completada" && <button type="button" onClick={() => {
                                  descargarComprobante(compra.id_compra, token).catch((err: Error) => window.alert(err.message));
                                }}>Descargar comprobante PDF</button>}
                                <h4>Videojuegos incluidos</h4>

                                {compra.videojuegos.map(
                                  (juego) => (
                                    <div
                                      className="historial-juego"
                                      key={juego.id_videojuego}
                                    >
                                      {juego.portada ? (
                                        <img
                                          src={juego.portada}
                                          alt={juego.nombre}
                                        />
                                      ) : (
                                        <div className="historial-sin-portada">
                                          🎮
                                        </div>
                                      )}

                                      <div className="historial-juego-info">
                                        <strong>
                                          {juego.nombre}
                                        </strong>

                                        <span>
                                          {formatearPrecio(
                                            juego.precio_unitario
                                          )}
                                        </span>
                                      </div>
                                    </div>
                                  )
                                )}

                                <div className="historial-pago">
                                  <div>
                                    <span>Método</span>
                                    <strong>
                                      {compra.metodo_pago}
                                    </strong>
                                  </div>

                                  <div>
                                    <span>Estado del pago</span>
                                    <strong>
                                      {compra.estado_pago}
                                    </strong>
                                  </div>

                                  <div>
                                    <span>Total registrado</span>
                                    <strong>
                                      {formatearPrecio(
                                        compra.total
                                      )}
                                    </strong>
                                  </div>
                                </div>

                                <p className="historial-nota">
                                  Los pagos con tarjeta de
                                  BabelGames son simulaciones
                                  académicas. No representan
                                  cobros reales.
                                </p>
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  )}
              </>
            )}

            {seccion === "configuracion" && (
              <>
                <div className="perfil-panel-titulo">
                  <h2>Configuración de cuenta</h2>
                  <p>
                    Administra las preferencias
                    de tu perfil.
                  </p>
                </div>

                <ConfiguracionPerfil token={token} />
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default Perfil;
