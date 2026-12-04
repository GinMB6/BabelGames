import EvidenciasReclamo from "../components/EvidenciasReclamo";
import Paginacion from "../components/Paginacion";
import HistorialReclamo from "../components/HistorialReclamo";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import "../styles/reclamos.css";

import { API_URL as API } from "../api";

type Reclamo = {
  id_reclamo: number;
  videojuego: string | null;
  asunto: string;
  descripcion: string;
  fecha_reclamo: string;
  estado: string;
  prioridad: string;
  respuesta_soporte: string | null;
};

type Juego = {
  id_videojuego: number;
  nombre: string;
};

interface Props {
  token: string;
  volver: () => void;
}

export default function Reclamos({ token, volver }: Props) {
  const [pagina, setPagina] = useState(1);
  const [reclamos, setReclamos] = useState<Reclamo[]>([]);
  const [juegos, setJuegos] = useState<Juego[]>([]);

  const [asunto, setAsunto] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [idJuego, setIdJuego] = useState("");

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const [respuestaReclamos, respuestaBiblioteca] =
        await Promise.all([
          fetch(`${API}/reclamos`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }),
          fetch(`${API}/biblioteca`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          })
        ]);

      const datosReclamos = await respuestaReclamos.json();
      const datosBiblioteca = await respuestaBiblioteca.json();

      if (!respuestaReclamos.ok) {
        throw new Error(
          datosReclamos.error || "Error al cargar reclamos"
        );
      }

      setReclamos(datosReclamos.reclamos || []);

      if (respuestaBiblioteca.ok) {
        setJuegos(datosBiblioteca.videojuegos || []);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error de conexión"
      );
    }
  }, [token]);

  useEffect(() => {
    let activo = true;
    void Promise.resolve().then(() => { if (activo) return cargar(); });
    return () => { activo = false; };
  }, [cargar]);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    setError("");
    setMensaje("");
    setGuardando(true);

    try {
      const respuesta = await fetch(`${API}/reclamos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          asunto,
          descripcion,
          id_videojuego: idJuego || null
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.error || "No se pudo registrar el reclamo"
        );
      }

      setAsunto("");
      setDescripcion("");
      setIdJuego("");

      setMensaje(
        `Reclamo #${datos.id_reclamo} registrado correctamente`
      );

      await cargar();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error de conexión"
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <main className="reclamos-pagina">
      <button
        type="button"
        className="detalle-volver"
        onClick={volver}
      >
        ← Volver
      </button>

      <h1>Mis reclamos</h1>

      <p>
        Cuéntanos qué ocurrió. Nuestro equipo de soporte
        revisará tu solicitud.
      </p>

      <section className="reclamos-panel">
        <h2>Registrar reclamo</h2>

        <form
          onSubmit={enviar}
          className="reclamos-form"
        >
          <label>
            Videojuego (opcional)

            <select
              value={idJuego}
              onChange={(e) => setIdJuego(e.target.value)}
            >
              <option value="">Problema general</option>

              {juegos.map((juego) => (
                <option
                  key={juego.id_videojuego}
                  value={juego.id_videojuego}
                >
                  {juego.nombre}
                </option>
              ))}
            </select>
          </label>

          <label>
            Asunto

            <input
              required
              minLength={5}
              maxLength={150}
              value={asunto}
              onChange={(e) => setAsunto(e.target.value)}
              placeholder="Ej. Mi compra no aparece"
            />
          </label>

          <label>
            Descripción

            <textarea
              required
              minLength={10}
              maxLength={5000}
              rows={5}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Describe lo sucedido..."
            />
          </label>

          <button
            type="submit"
            className="reclamos-boton"
            disabled={guardando}
          >
            {guardando
              ? "Enviando..."
              : "Enviar reclamo"}
          </button>
        </form>
      </section>

      {error && (
        <p role="alert" className="reclamos-error">
          {error}
        </p>
      )}

      {mensaje && (
        <p className="reclamos-exito">
          {mensaje}
        </p>
      )}

      <h2>Seguimiento de mis reclamos</h2>

      {reclamos.length === 0 ? (
        <p>Aún no tienes reclamos registrados.</p>
      ) : (
        <div className="reclamos-lista">
          <Paginacion pagina={pagina} hayMas={reclamos.length > pagina * 10} cambiar={setPagina} />
          {reclamos.slice((pagina - 1) * 10, pagina * 10).map((reclamo) => (
            <article
              className="reclamos-panel"
              key={reclamo.id_reclamo}
            >
              <div className="reclamos-cabecera">
                <strong>
                  #{reclamo.id_reclamo} · {reclamo.asunto}
                </strong>

                <span>{reclamo.estado}</span>
              </div>

              <p className="reclamos-muted">
                {reclamo.videojuego || "Consulta general"}
                {" · "}
                Prioridad: {reclamo.prioridad}
                {" · "}
                {new Date(
                  reclamo.fecha_reclamo
                ).toLocaleDateString("es-PE")}
              </p>

              <p>{reclamo.descripcion}</p>

              <HistorialReclamo id={reclamo.id_reclamo} token={token} />
              <EvidenciasReclamo id={reclamo.id_reclamo} token={token} editable />

              {reclamo.respuesta_soporte && (
                <div className="reclamos-respuesta">
                  <strong>Respuesta de soporte</strong>
                  <p>{reclamo.respuesta_soporte}</p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}