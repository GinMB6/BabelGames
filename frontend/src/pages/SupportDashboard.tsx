import { useEffect, useState } from "react";
import "../styles/support.css";

const API = "http://127.0.0.1:5000/api";

type Reclamo = {
  id_reclamo: number;
  cliente: string;
  correo: string;
  videojuego: string | null;
  asunto: string;
  descripcion: string;
  fecha_reclamo: string;
  estado: string;
  prioridad: string;
  respuesta_soporte: string | null;
};

interface Props {
  token: string;
  salir: () => void;
}

const ESTADOS = [
  "Pendiente",
  "En revisión",
  "Solucionado",
  "Cerrado"
];

export default function SupportDashboard({
  token,
  salir
}: Props) {
  const [reclamos, setReclamos] = useState<Reclamo[]>([]);
  const [filtro, setFiltro] = useState("Todos");

  const [seleccionado, setSeleccionado] =
    useState<number | null>(null);

  const [estado, setEstado] = useState("Pendiente");
  const [prioridad, setPrioridad] = useState("Media");
  const [respuesta, setRespuesta] = useState("");

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      const respuestaAPI = await fetch(
        `${API}/support/reclamos`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const datos = await respuestaAPI.json();

      if (!respuestaAPI.ok) {
        throw new Error(
          datos.error || "Error al cargar reclamos"
        );
      }

      setReclamos(datos.reclamos || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error de conexión"
      );
    }
  }

  useEffect(() => {
    void cargar();
  }, [token]);

  function elegir(reclamo: Reclamo) {
    setSeleccionado(reclamo.id_reclamo);
    setEstado(reclamo.estado);
    setPrioridad(reclamo.prioridad);
    setRespuesta(reclamo.respuesta_soporte || "");
    setMensaje("");
    setError("");
  }

  async function guardar() {
    if (seleccionado === null) return;

    setGuardando(true);
    setError("");
    setMensaje("");

    try {
      const respuestaAPI = await fetch(
        `${API}/support/reclamos/${seleccionado}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            estado,
            prioridad,
            ...(respuesta.trim()
              ? { respuesta_soporte: respuesta.trim() }
              : {})
          })
        }
      );

      const datos = await respuestaAPI.json();

      if (!respuestaAPI.ok) {
        throw new Error(
          datos.error || "Error al guardar"
        );
      }

      setMensaje("Cambios guardados correctamente");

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

  const visibles = reclamos.filter(
    (reclamo) =>
      filtro === "Todos" || reclamo.estado === filtro
  );

  const actual = reclamos.find(
    (reclamo) => reclamo.id_reclamo === seleccionado
  );

  return (
    <main className="support-pagina">
      <div className="support-titulo">
        <div>
          <p className="support-etiqueta">
            BABELGAMES · SOPORTE
          </p>

          <h1>Panel de atención</h1>
        </div>

        <button type="button" onClick={salir}>
          Cerrar sesión
        </button>
      </div>

      <div className="support-resumen">
        <div>
          <strong>{reclamos.length}</strong>
          <span>Total</span>
        </div>

        <div>
          <strong>
            {
              reclamos.filter(
                (r) => r.estado === "Pendiente"
              ).length
            }
          </strong>
          <span>Pendientes</span>
        </div>

        <div>
          <strong>
            {
              reclamos.filter(
                (r) => r.estado === "En revisión"
              ).length
            }
          </strong>
          <span>En revisión</span>
        </div>
      </div>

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

      <div className="support-columnas">
        <section className="support-panel">
          <h2>Solicitudes</h2>

          <label>
            Filtrar por estado

            <select
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
            >
              {["Todos", ...ESTADOS].map((valor) => (
                <option key={valor} value={valor}>
                  {valor}
                </option>
              ))}
            </select>
          </label>

          {visibles.length === 0 ? (
            <p>No hay reclamos en este estado.</p>
          ) : (
            visibles.map((reclamo) => (
              <button
                key={reclamo.id_reclamo}
                type="button"
                className={
                  `support-item ${
                    seleccionado === reclamo.id_reclamo
                      ? "activo"
                      : ""
                  }`
                }
                onClick={() => elegir(reclamo)}
              >
                <strong>
                  #{reclamo.id_reclamo} · {reclamo.asunto}
                </strong>

                <small>
                  {reclamo.cliente} · {reclamo.estado}
                  {" · "}
                  {reclamo.prioridad}
                </small>
              </button>
            ))
          )}
        </section>

        <section className="support-panel">
          {!actual ? (
            <p>
              Selecciona un reclamo para revisarlo.
            </p>
          ) : (
            <>
              <h2>
                Reclamo #{actual.id_reclamo}
              </h2>

              <p>
                <strong>Cliente:</strong>{" "}
                {actual.cliente} ({actual.correo})
              </p>

              <p>
                <strong>Videojuego:</strong>{" "}
                {actual.videojuego || "General"}
              </p>

              <p>
                <strong>Asunto:</strong>{" "}
                {actual.asunto}
              </p>

              <p className="support-descripcion">
                {actual.descripcion}
              </p>

              <label>
                Estado

                <select
                  value={estado}
                  onChange={(e) => setEstado(e.target.value)}
                >
                  {ESTADOS.map((valor) => (
                    <option key={valor} value={valor}>
                      {valor}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Prioridad

                <select
                  value={prioridad}
                  onChange={(e) =>
                    setPrioridad(e.target.value)
                  }
                >
                  {["Baja", "Media", "Alta"].map((valor) => (
                    <option key={valor} value={valor}>
                      {valor}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Respuesta al cliente

                <textarea
                  rows={6}
                  maxLength={5000}
                  value={respuesta}
                  onChange={(e) =>
                    setRespuesta(e.target.value)
                  }
                  placeholder="Escribe la respuesta de soporte..."
                />
              </label>

              <button
                type="button"
                className="reclamos-boton"
                disabled={guardando}
                onClick={guardar}
              >
                {guardando
                  ? "Guardando..."
                  : "Guardar cambios"}
              </button>
            </>
          )}
        </section>
      </div>
    </main>
  );
}