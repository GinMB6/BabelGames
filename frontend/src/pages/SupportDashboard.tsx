import logoBabel from "../assets/logos/LogoBabel.png";
import EvidenciasReclamo from "../components/EvidenciasReclamo";
import HistorialReclamo from "../components/HistorialReclamo";
import Paginacion from "../components/Paginacion";
import RegistroPaginado from "../components/RegistroPaginado";
import { useCallback, useEffect, useState } from "react";
import "../styles/support.css";

import { API_URL as API } from "../api";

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
  const [pagina, setPagina] = useState(1);
  const [hayMas, setHayMas] = useState(false);
  const [verClientes, setVerClientes] = useState(false);
  const [cliente, setCliente] = useState<number | null>(null);
  const [filtro, setFiltro] = useState("Todos");

  const [seleccionado, setSeleccionado] =
    useState<number | null>(null);

  const [estado, setEstado] = useState("Pendiente");
  const [prioridad, setPrioridad] = useState("Media");
  const [respuesta, setRespuesta] = useState("");

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const respuestaAPI = await fetch(
        `${API}/support/reclamos?pagina=${pagina}&estado=${encodeURIComponent(filtro)}`,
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
      setHayMas(Boolean(datos.hay_mas));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error de conexión"
      );
    }
  }, [token, pagina, filtro]);

  useEffect(() => {
    let activo = true;
    void Promise.resolve().then(() => { if (activo) return cargar(); });
    return () => { activo = false; };
  }, [cargar]);

  function elegir(reclamo: Reclamo) {
    setSeleccionado(reclamo.id_reclamo);
    setEstado(reclamo.estado);
    setPrioridad(reclamo.prioridad);
    setRespuesta(reclamo.respuesta_soporte || "");
    setMensaje("");
    setError("");
  }

  async function guardar() {
    if (seleccionado === null || actual?.estado === "Cerrado") return;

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
      <aside className="support-sidebar">
        <img src={logoBabel} alt="BabelGames" className="support-logo" />
        <p className="support-etiqueta">SOPORTE</p>
        <nav aria-label="Menú de soporte">
          <button type="button" className={!verClientes ? "activo" : ""} onClick={() => setVerClientes(false)}>◈ &nbsp; Panel de atención</button>
          <button type="button" className={verClientes ? "activo" : ""} onClick={() => setVerClientes(true)}>♙ &nbsp; Clientes y movimientos</button>
        </nav>
        <button type="button" className="support-salir" onClick={salir}>Cerrar sesión</button>
      </aside>
      <div className="support-contenido">
      <div className="support-titulo">
        <div>
          <p className="support-etiqueta">
            BABELGAMES · SOPORTE
          </p>

          <h1>{verClientes ? "Clientes y movimientos" : "Panel de atención"}</h1>
          <p className="support-subtitulo">{verClientes ? "Consulta la información y las compras de los clientes." : "Gestiona y da seguimiento a las solicitudes de nuestros usuarios."}</p>
        </div>

        <span className="support-rol">Soporte</span>
      </div>

      {verClientes ? (
<section className="support-panel">
        <h2>Clientes</h2>
        <RegistroPaginado ruta="/support/usuarios" token={token} buscador seleccionarBusqueda={() => setCliente(null)}
          columnas={[["id_usuario", "ID"], ["nombre_usuario", "Cliente"], ["correo", "Correo"], ["estado_cuenta", "Cuenta activa"]]}
          seleccionar={(fila) => setCliente(Number(fila.id_usuario))} />
        {cliente !== null && <>
          <h3>Compras del cliente #{cliente}</h3>
          <RegistroPaginado key={cliente} ruta={`/support/usuarios/${cliente}/movimientos`} token={token}
            columnas={[["id_compra", "Compra"], ["total", "Total"], ["estado", "Estado"], ["fecha_compra", "Fecha"]]} />
        </>}
      </section>

      ) : (<>
      <div className="support-resumen">
        <div>
          <strong>{reclamos.length}</strong>
          <span>Total de solicitudes · página actual</span>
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
          <Paginacion pagina={pagina} hayMas={hayMas} cambiar={setPagina} />

          <label>
            Filtrar por estado

            <select
              value={filtro}
              onChange={(e) => { setFiltro(e.target.value); setPagina(1); }}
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
            <div className="support-vacio">
              <img src={logoBabel} alt="" />
              <h2>Selecciona un reclamo para revisarlo</h2>
              <p>Aquí podrás ver el detalle, responder y actualizar el estado de la solicitud.</p>
            </div>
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

              {actual.estado === "Cerrado" ? (
                <div className="support-lectura">
                  <p><strong>Estado:</strong> Cerrado</p>
                  <p><strong>Prioridad:</strong> {actual.prioridad}</p>
                  <strong>Respuesta al cliente</strong>
                  <p className="support-descripcion">{actual.respuesta_soporte || "Sin respuesta"}</p>
                  <small>Este reclamo está cerrado y no admite cambios.</small>
                </div>
              ) : (<>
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
              </>)}
            </>
          )}
        </section>
      </div>
      {actual && <section className="support-panel" key={actual.id_reclamo}>
        <HistorialReclamo id={actual.id_reclamo} token={token} />
        <EvidenciasReclamo id={actual.id_reclamo} token={token} />
      </section>}
      </>)}
      </div>
    </main>
  );
}