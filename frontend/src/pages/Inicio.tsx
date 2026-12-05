import { useEffect, useState, useRef } from "react";
import VideojuegoCard, { type Videojuego } from "../components/VideojuegoCard";
import Paginacion from "../components/Paginacion";
import { api } from "../api";
import VistaPreviaJuego from "../components/VistaPreviaJuego";

interface Props {
  videojuegos: Videojuego[];
  busqueda: string;
  cargando: boolean;
  error: string;
  token?: string;
  verDetalle: (id: number) => void;
}

const POR_PAGINA = 12;

function Carrusel({ juegos, verDetalle }: {
  juegos: Videojuego[];
  verDetalle: (id: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [izquierda, setIzquierda] = useState(false);
  const [derecha, setDerecha] = useState(false);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento) return;

    function actualizar() {
      if (!elemento) return;

      setIzquierda(elemento.scrollLeft > 2);
      setDerecha(
        elemento.scrollLeft + elemento.clientWidth
        < elemento.scrollWidth - 2
      );
    }

    actualizar();

    elemento.addEventListener("scroll", actualizar);
    const observer = new ResizeObserver(actualizar);
    observer.observe(elemento);

    return () => {
      elemento.removeEventListener("scroll", actualizar);
      observer.disconnect();
    };
  }, [juegos]);

  function mover(direccion: number) {
    ref.current?.scrollBy({
      left: direccion * ref.current.clientWidth * 0.8,
      behavior: "smooth"
    });
  }

  return (
    <div className="carrusel-contenedor">
      <div className="franja-juegos" ref={ref}>
        {juegos.map((juego) => (
          <VideojuegoCard
            key={juego.id_videojuego}
            videojuego={juego}
            verDetalle={verDetalle}
          />
        ))}
      </div>

      {izquierda && (
        <button
          type="button"
          className="carrusel-flecha carrusel-izquierda"
          aria-label="Anterior"
          onClick={() => mover(-1)}
        >
          ‹
        </button>
      )}

      {derecha && (
        <button
          type="button"
          className="carrusel-flecha carrusel-derecha"
          aria-label="Siguiente"
          onClick={() => mover(1)}
        >
          ›
        </button>
      )}
    </div>
  );
}

export default function Inicio({ videojuegos, busqueda, cargando, error, token, verDetalle }: Props) {
  const [turno, setTurno] = useState(0);
  const [vistaPrevia, setVistaPrevia] = useState<Videojuego | null>(null);
  const [genero, setGenero] = useState("");
  const [precio, setPrecio] = useState("");
  const [valoracion, setValoracion] = useState("0");
  const [orden, setOrden] = useState("popularidad");
  const [paginacion, setPaginacion] = useState({ busqueda: "", pagina: 1 });
  const [recomendaciones, setRecomendaciones] = useState<Videojuego[]>([]);
  const [recomendacionError, setRecomendacionError] = useState("");
  const pagina = paginacion.busqueda === busqueda ? paginacion.pagina : 1;
  const cambiar = (nueva: number) => setPaginacion({ busqueda, pagina: nueva });

  useEffect(() => {
    if (!token) return;
    const controlador = new AbortController();
    api<{ videojuegos: Videojuego[] }>("/recomendaciones", token, { signal: controlador.signal })
      .then((datos) => setRecomendaciones(datos.videojuegos))
      .catch(() => {
        if (!controlador.signal.aborted) setRecomendacionError("No se pudieron cargar las recomendaciones.");
      });
    return () => controlador.abort();
  }, [token]);

  const generos = [...new Set(videojuegos.flatMap((juego) => juego.generos ?? []))].sort();
  const populares = [...videojuegos].sort((a, b) => (b.popularidad ?? 0) - (a.popularidad ?? 0));
  const filtrados = videojuegos.filter((juego) =>
    juego.nombre.toLocaleLowerCase().includes(busqueda.trim().toLocaleLowerCase()) &&
    (!genero || juego.generos?.includes(genero)) &&
    (!precio || juego.precio <= Number(precio)) &&
    (juego.valoracion ?? 0) >= Number(valoracion)
  ).sort((a, b) => orden === "precio-asc" ? a.precio - b.precio :
    orden === "precio-desc" ? b.precio - a.precio : (b.popularidad ?? 0) - (a.popularidad ?? 0));
  const explorando = Boolean(busqueda.trim() || genero || precio || Number(valoracion));
  const candidatos = [...populares].sort((a, b) => Number(Boolean(b.banner || b.portada)) - Number(Boolean(a.banner || a.portada)));
  const cantidadDestacados = candidatos.length;
  const destacados = Array.from({ length: Math.min(3, cantidadDestacados) }, (_, i) =>
    candidatos[(turno + i) % cantidadDestacados]);

  // Rotamos los destacados mientras no haya una vista previa abierta.
  useEffect(() => {
    if (explorando || vistaPrevia || cantidadDestacados <= 3) return;
    const intervalo = window.setInterval(() => {
      setTurno(actual => (actual + 3) % cantidadDestacados);
    }, 60000);
    return () => window.clearInterval(intervalo);
  }, [explorando, vistaPrevia, cantidadDestacados]);

function franja(titulo: string, juegos: Videojuego[]) {
  return (
    <section className="tienda" key={titulo}>
      <h2>{titulo}</h2>
      <Carrusel juegos={juegos} verDetalle={verDetalle} />
    </section>
  );
}

  return <main id="inicio">
    {!explorando && destacados.length > 0 && <section className="tienda">
      <h1>Destacados</h1>
      <div className="panel-destacados">
        {destacados.map((juego) => <button key={juego.id_videojuego}
          type="button" onClick={() => setVistaPrevia(juego)}>
          {(juego.banner || juego.portada) && <img src={(juego.banner || juego.portada)!} alt="" />}
          <strong>{juego.nombre}</strong>
        </button>)}
      </div>
    </section>}
    <section id="tienda" className="tienda">
      <h2>Catálogo</h2>
      <div className="filtros-catalogo">
        <label>Género<select aria-label="Género" value={genero} onChange={(e) => { setGenero(e.target.value); cambiar(1); }}>
          <option value="">Todos</option>{generos.map((g) => <option key={g}>{g}</option>)}
        </select></label>
        <label>Precio máximo (S/)<input type="number" min={0} step="0.01" value={precio}
          onChange={(e) => { setPrecio(e.target.value); cambiar(1); }} /></label>
        <label>Valoración mínima<select aria-label="Valoración mínima" value={valoracion} onChange={(e) => { setValoracion(e.target.value); cambiar(1); }}>
          <option value="0">Cualquiera</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} estrellas</option>)}
        </select></label>
        <label>Orden<select aria-label="Orden del catálogo" value={orden} onChange={(e) => { setOrden(e.target.value); cambiar(1); }}>
          <option value="popularidad">Popularidad</option><option value="precio-asc">Menor precio</option>
          <option value="precio-desc">Mayor precio</option>
        </select></label>
      </div>
      {cargando && <p role="status">Cargando videojuegos…</p>}
      {error && <p role="alert">{error}</p>}
      {!cargando && !error && <>
        <p>{filtrados.length} videojuegos</p>
        {filtrados.length === 0 && <p>No hay videojuegos que coincidan con los filtros.</p>}
        <div className="grid-videojuegos">
          {filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA).map((juego) =>
            <VideojuegoCard key={juego.id_videojuego} videojuego={juego} verDetalle={verDetalle} />)}
        </div>
        <Paginacion pagina={pagina} hayMas={filtrados.length > pagina * POR_PAGINA} cambiar={cambiar} />
      </>}
    </section>
    {!explorando && !cargando && !error && <>
      {token && recomendacionError && <p className="tienda" role="alert">{recomendacionError}</p>}
      {token && recomendaciones.length > 0 && franja("Recomendados para ti", recomendaciones)}
      {populares.some((juego) => juego.popularidad) && franja("Más vendidos", populares.filter((juego) => juego.popularidad).slice(0, 8))}
      {generos.map((g) => franja(g, populares.filter((juego) => juego.generos?.includes(g)).slice(0, 8)))}
    </>}
    {vistaPrevia && <VistaPreviaJuego key={vistaPrevia.id_videojuego} juego={vistaPrevia}
      cerrar={() => setVistaPrevia(null)} verDetalle={id => { setVistaPrevia(null); verDetalle(id); }} />}
  </main>;
}
