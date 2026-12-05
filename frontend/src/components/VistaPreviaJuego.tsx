import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { api } from "../api";
import type { Videojuego } from "./VideojuegoCard";
import "../styles/vista-previa.css";

interface Props {
  juego: Videojuego;
  cerrar: () => void;
  verDetalle: (id: number) => void;
}
interface Detalle extends Videojuego {
  multimedia?: { tipo_recurso: string; ruta_archivo: string }[];
}

export default function VistaPreviaJuego({ juego, cerrar, verDetalle }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [url, setUrl] = useState("");
  const [fallido, setFallido] = useState(false);
  const [cargando, setCargando] = useState(true);
  const poster = juego.banner || juego.portada || undefined;

  useEffect(() => {
    const elemento = dialogo.current;
    elemento?.showModal();
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { elemento?.close(); document.body.style.overflow = anterior; };
  }, []);

  useEffect(() => {
    const controlador = new AbortController();
    api<{ videojuego: Detalle }>(`/videojuegos/${juego.id_videojuego}`, undefined, { signal: controlador.signal })
      .then(datos => {
        if (!controlador.signal.aborted) setUrl(datos.videojuego.multimedia?.find(r => r.tipo_recurso === "video")?.ruta_archivo || "");
      })
      .catch(() => { if (!controlador.signal.aborted) setFallido(true); })
      .finally(() => { if (!controlador.signal.aborted) setCargando(false); });
    return () => controlador.abort();
  }, [juego.id_videojuego]);

  useEffect(() => {
    const elemento = video.current;
    if (!url || !elemento || fallido) return;
    let hls: Hls | undefined;
    const reproducir = () => { void elemento.play().catch(() => {}); };
    const esHls = /\.m3u8(?:[?#]|$)/i.test(url);
    if (esHls && Hls.isSupported()) {
      hls = new Hls();
      hls.on(Hls.Events.ERROR, (_evento, datos) => { if (datos.fatal) setFallido(true); });
      hls.on(Hls.Events.MANIFEST_PARSED, reproducir);
      hls.loadSource(url);
      hls.attachMedia(elemento);
    } else if (!esHls || elemento.canPlayType("application/vnd.apple.mpegurl")) {
      elemento.src = url;
      reproducir();
    } else { setFallido(true); }
    return () => { hls?.destroy(); elemento.pause(); elemento.removeAttribute("src"); elemento.load(); };
  }, [url, fallido]);

  return <dialog ref={dialogo} className="vista-previa-juego" aria-labelledby="vista-previa-titulo"
    onCancel={e => { e.preventDefault(); cerrar(); }}
    onClick={e => { if (e.target === e.currentTarget) cerrar(); }}>
    <article className="vista-previa-contenido">
      <button type="button" className="vista-previa-cerrar" aria-label="Cerrar vista previa" onClick={cerrar}>×</button>
      <div className="vista-previa-media">
        {url && !fallido ? <video ref={video} poster={poster} autoPlay muted playsInline controls onError={() => setFallido(true)} /> :
          poster ? <img src={poster} alt={juego.nombre} /> : <p>Vista previa no disponible</p>}
        {cargando && <span className="vista-previa-cargando">Cargando tráiler…</span>}
      </div>
      <div className="vista-previa-info">
        <span className="vista-previa-etiqueta">BABELGAMES · DESTACADO</span>
        <h2 id="vista-previa-titulo">{juego.nombre}</h2>
        <p>{juego.descripcion_corta}</p>
        <p className="vista-previa-generos">{juego.generos?.join(" · ") || juego.desarrollador}</p>
        <div className="vista-previa-pie">
          <strong>{juego.es_gratuito ? "GRATIS" : `S/ ${Number(juego.precio).toFixed(2)}`}</strong>
          <button type="button" onClick={() => verDetalle(juego.id_videojuego)}>Ver videojuego</button>
        </div>
      </div>
    </article>
  </dialog>;
}
