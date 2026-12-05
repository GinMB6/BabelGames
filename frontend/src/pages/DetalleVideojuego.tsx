import Hls from "hls.js";
import { api } from "../api";

import { useEffect, useRef, useState } from "react";

import { API_URL } from "../api";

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
  multimedia?: {
    tipo_recurso: string;
    ruta_archivo: string;
    orden?: number;
  }[];
  requisitos_minimos: Requisitos;
  requisitos_recomendados: Requisitos;
}

interface JuegoBiblioteca {
  id_videojuego: number;
  estado_descarga: string;
}

interface Props {
  idVideojuego: number;
  volver: () => void;
  agregarCarrito: (id: number) => Promise<void>;
  adquirirGratis: (id: number) => Promise<boolean>;
  token: string | null;
  desdeBiblioteca: boolean;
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
  const [imagenFallida, setImagenFallida] = useState<string | null>(null);

  if (!src || src === imagenFallida) {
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
      onError={() => setImagenFallida(src)}
    />
  );
}

// Reproduce HLS de Steam o un archivo de vídeo directo.
function Reproductor({ url, poster, onError }: {
  url: string;
  poster?: string;
  onError: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const errorRef = useRef(onError);
  useEffect(() => { errorRef.current = onError; }, [onError]);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento) return;
    let hls: Hls | undefined;
    const reproducir = () => { void elemento.play().catch(() => {}); };
    const esHls = /\.m3u8(?:[?#]|$)/i.test(url);
    if (esHls && Hls.isSupported()) {
      hls = new Hls();
      hls.on(Hls.Events.ERROR, (_evento, datos) => {
        if (datos.fatal) errorRef.current();
      });
      hls.on(Hls.Events.MANIFEST_PARSED, reproducir);
      hls.loadSource(url);
      hls.attachMedia(elemento);
    } else if (!esHls || elemento.canPlayType("application/vnd.apple.mpegurl")) {
      elemento.src = url;
      reproducir();
    } else {
      errorRef.current();
    }
    return () => {
      hls?.destroy();
      elemento.pause();
      elemento.removeAttribute("src");
      elemento.load();
    };
  }, [url]);

  return <video ref={ref} className="detalle-banner detalle-video" poster={poster}
    controls autoPlay muted playsInline onError={onError} />;
}

function BannerMultimedia({ juego }: { juego: VideojuegoDetalle }) {
  const [fallido, setFallido] = useState(false);
  const video = juego.multimedia?.find(r => r.tipo_recurso === "video");
  return video && !fallido ? (
    <Reproductor url={video.ruta_archivo} poster={juego.banner ?? undefined}
      onError={() => setFallido(true)} />
  ) : (
    <Imagen src={juego.banner} alt={`Banner de ${juego.nombre}`} className="detalle-banner" />
  );
}

function DetalleVideojuego({
  idVideojuego,
  volver,
  agregarCarrito,
  adquirirGratis,
  token,
  desdeBiblioteca
}: Props) {
  const [juego, setJuego] = useState<VideojuegoDetalle | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [procesando, setProcesando] = useState(false);
  const [adquirido, setAdquirido] = useState(false);

  const [estadoDescarga, setEstadoDescarga] = useState<
    "No descargado" | "Descargado" | null
  >(null);

  const [cargandoInstalacion, setCargandoInstalacion] = useState(false);
  const [valoracionMensaje, setValoracionMensaje] = useState("");
  const [instalando, setInstalando] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [errorInstalacion, setErrorInstalacion] = useState("");

  const intervaloRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const activoRef = useRef(true);

  useEffect(() => {
    activoRef.current = true;

    return () => {
      activoRef.current = false;

      if (intervaloRef.current !== null) {
        clearInterval(intervaloRef.current);
        intervaloRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarDetalle() {
      setCargando(true);
      setError("");
      setJuego(null);
      setAdquirido(false);

      try {
        const respuesta = await fetch(
          `${API_URL}/videojuegos/${idVideojuego}`,
          { signal: controlador.signal }
        );

        if (!respuesta.ok) {
          throw new Error("No se pudo cargar el videojuego");
        }

        const datos = await respuesta.json();

        if (!controlador.signal.aborted) {
          setJuego(datos.videojuego);
        }
      } catch {
        if (!controlador.signal.aborted) {
          setError(
            "No se pudo cargar el detalle del videojuego."
          );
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

  useEffect(() => {
    if (!desdeBiblioteca) return;

    const controlador = new AbortController();

    async function consultarInstalacion() {
      setCargandoInstalacion(true);
      setErrorInstalacion("");
      setEstadoDescarga(null);

      if (!token) {
        setErrorInstalacion("Debes iniciar sesión.");
        setCargandoInstalacion(false);
        return;
      }

      try {
        const respuesta = await fetch(
          `${API_URL}/biblioteca`,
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
            datos.error || "No se pudo consultar tu biblioteca"
          );
        }

        const encontrado = (
          datos.videojuegos as JuegoBiblioteca[]
        ).find(
          (item) => item.id_videojuego === idVideojuego
        );

        if (!encontrado) {
          throw new Error(
            "Este videojuego no pertenece a tu biblioteca."
          );
        }

        if (!controlador.signal.aborted) {
          setEstadoDescarga(
            encontrado.estado_descarga === "Descargado"
              ? "Descargado"
              : "No descargado"
          );
        }
      } catch (err) {
        if (!controlador.signal.aborted) {
          setErrorInstalacion(
            err instanceof Error
              ? err.message
              : "No se pudo consultar la instalación"
          );
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargandoInstalacion(false);
        }
      }
    }

    consultarInstalacion();

    return () => controlador.abort();
  }, [desdeBiblioteca, idVideojuego, token]);

  async function realizarAccion() {
    if (!juego || procesando || adquirido) return;

    setProcesando(true);

    try {
      if (juego.es_gratuito) {
        const exito = await adquirirGratis(juego.id_videojuego);

        if (exito) {
          setAdquirido(true);
        }
      } else {
        await agregarCarrito(juego.id_videojuego);
      }
    } finally {
      setProcesando(false);
    }
  }

  function instalarVideojuego() {
    if (
      !token ||
      instalando ||
      estadoDescarga !== "No descargado"
    ) {
      return;
    }

    setErrorInstalacion("");
    setProgreso(0);
    setInstalando(true);

    let avance = 0;

    intervaloRef.current = setInterval(() => {
      avance = Math.min(avance + 10, 100);

      if (!activoRef.current) return;

      setProgreso(avance);

      if (avance < 100) return;

      if (intervaloRef.current !== null) {
        clearInterval(intervaloRef.current);
        intervaloRef.current = null;
      }

      void finalizarInstalacion(token);
    }, 1000);
  }

  async function finalizarInstalacion(tokenActual: string) {
    try {
      const respuesta = await fetch(
        `${API_URL}/biblioteca/${idVideojuego}/instalacion`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenActual}`
          },
          body: JSON.stringify({
            estado_descarga: "Descargado"
          })
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.error || "No se pudo registrar la instalación"
        );
      }

      if (activoRef.current) {
        setEstadoDescarga("Descargado");
      }
    } catch (err) {
      if (activoRef.current) {
        setErrorInstalacion(
          err instanceof Error
            ? err.message
            : "Error al finalizar la instalación"
        );
        setProgreso(0);
      }
    } finally {
      if (activoRef.current) {
        setInstalando(false);
      }
    }
  }

  return (
    <main className="detalle-pagina">
      <button
        className="detalle-volver"
        type="button"
        onClick={volver}
      >
        {desdeBiblioteca
          ? "← Volver a mi biblioteca"
          : "← Volver a la tienda"}
      </button>

      {cargando && (
        <p className="estado">
          Cargando videojuego...
        </p>
      )}

      {error && (
        <p className="estado error">{error}</p>
      )}

      {juego && (
        <>
          <h1>{juego.nombre}</h1>

          <BannerMultimedia key={juego.id_videojuego} juego={juego} />

          {/* Capturas del videojuego */}
          <div className="detalle-capturas">
            {juego.multimedia
              ?.filter((recurso) => recurso.tipo_recurso === "captura")
              .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
              .map((recurso, indice) => (
                <Imagen
                  key={recurso.ruta_archivo}
                  src={recurso.ruta_archivo}
                  alt={`Captura ${indice + 1} de ${juego.nombre}`}
                  className="detalle-captura"
                />
              ))}
          </div>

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
                  {desdeBiblioteca ? (
                    <>
                      <span className="detalle-precio">
                        EN TU BIBLIOTECA
                      </span>

                      {cargandoInstalacion && (
                        <p className="detalle-aviso">
                          Consultando instalación...
                        </p>
                      )}

                      {errorInstalacion && (
                        <p
                          className="auth-error"
                          role="alert"
                        >
                          {errorInstalacion}
                        </p>
                      )}

                      <label>Tu valoración
                        <select aria-label="Tu valoración" defaultValue="" onChange={(e) => {
                          if (!token || !e.target.value) return;
                          api<{ mensaje: string }>(`/videojuegos/${idVideojuego}/valoracion`, token, {
                            method: "PUT", body: JSON.stringify({ puntuacion: Number(e.target.value) }),
                          }).then((datos) => setValoracionMensaje(datos.mensaje))
                            .catch((err: Error) => setValoracionMensaje(err.message));
                        }}>
                          <option value="" disabled>Selecciona estrellas</option>
                          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} / 5</option>)}
                        </select>
                      </label>
                      {valoracionMensaje && <p role="status">{valoracionMensaje}</p>}
                      {!cargandoInstalacion &&
                        estadoDescarga === "No descargado" &&
                        !instalando && (
                          <button
                            type="button"
                            className="btn-agregar-carrito"
                            onClick={instalarVideojuego}
                          >
                            ⬇ Simular instalación
                          </button>
                        )}

                      {instalando && (
                        <div
                          className="instalacion-panel"
                          role="status"
                          aria-live="polite"
                        >
                          <p>
                            {progreso < 100
                              ? "Instalando videojuego..."
                              : "Finalizando instalación..."}
                          </p>

                          <div
                            className="instalacion-barra"
                            role="progressbar"
                            aria-label="Progreso de instalación"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={progreso}
                          >
                            <div
                              className="instalacion-progreso"
                              style={{
                                width: `${progreso}%`
                              }}
                            />
                          </div>

                          <strong>{progreso}%</strong>
                        </div>
                      )}

                      {!instalando &&
                        estadoDescarga === "Descargado" && (
                          <>
                            <p className="instalacion-exito">
                              ✓ Instalación simulada
                            </p>

                            <button
                              type="button"
                              className="btn-abrir-juego"
                              onClick={() => setErrorInstalacion("Juego iniciado en la simulación académica.")}
                            >
                              ▶ Abrir juego
                            </button>
                          </>
                        )}
                    </>
                  ) : (
                    <>
                      <span className="detalle-precio">
                        {juego.es_gratuito
                          ? "GRATIS"
                          : `S/ ${juego.precio.toFixed(2)}`}
                      </span>

                      <button
                        type="button"
                        className="btn-agregar-carrito"
                        disabled={procesando || adquirido}
                        onClick={realizarAccion}
                      >
                        {procesando
                          ? "Procesando..."
                          : adquirido
                            ? "✓ En tu biblioteca"
                            : juego.es_gratuito
                              ? "🎮 Obtener gratis"
                              : "🛒 Agregar al carrito"}
                      </button>
                    </>
                  )}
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
