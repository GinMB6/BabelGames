
import { useEffect, useState, type FormEvent } from "react";
import logo from "../assets/logos/LogoBabel.png";
import "../styles/admin.css";
import { api } from "../api";
import RegistroPaginado from "../components/RegistroPaginado";
import EstadisticasAdmin from "../components/EstadisticasAdmin";

type Serie = { etiqueta: string; valor: number }[];

type Resumen = {
  ventas: Serie;
  reclamos: Serie;
  cuentas: Serie;
  total_videojuegos: number;
  total_ventas: number;
};

type Juego = Record<string, string | number | boolean | null> & {
  generos: string[];
  etiquetas: string[];
  recursos: {
    tipo_recurso: string;
    ruta_archivo: string;
  }[];
};

const CAMPOS = [
  ["nombre", "Nombre"],
  ["desarrollador", "Desarrollador"],
  ["fecha_lanzamiento", "Fecha de lanzamiento"],
  ["precio", "Precio en soles"],
  ["descripcion_corta", "Descripción corta"],
  ["descripcion_larga", "Descripción larga"],
  ["so_minimo", "Sistema operativo mínimo"],
  ["procesador_minimo", "Procesador mínimo"],
  ["ram_minima", "RAM mínima"],
  ["almacenamiento_minimo", "Almacenamiento mínimo"],
  ["red_minima", "Red mínima"],
  ["so_recomendado", "Sistema operativo recomendado"],
  ["procesador_recomendado", "Procesador recomendado"],
  ["ram_recomendada", "RAM recomendada"],
  ["almacenamiento_recomendado", "Almacenamiento recomendado"],
  ["red_recomendada", "Red recomendada"],
];

// Formulario para registrar y editar videojuegos.
function EditorCatalogo({ id, juego, token, guardar }: {
  id: number;
  juego: Juego | null;
  token: string;
  guardar: (id: number) => void;
}) {
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const campos = new FormData(evento.currentTarget);

    const dividir = (campo: string, separador: string) =>
      String(campos.get(campo) || "")
        .split(separador)
        .map((valor) => valor.trim())
        .filter(Boolean);

    const recursos = ["portada", "banner", "captura", "video"].flatMap(
      (tipo_recurso) =>
        dividir(tipo_recurso, "\n").map((ruta_archivo) => ({
          tipo_recurso,
          ruta_archivo
        }))
    );

    setOcupado(true);
    setError("");

    try {
      const resultado = await api<{ id_videojuego: number }>(
        `/admin/catalogo${id ? "/" + id : ""}`,
        token,
        {
          method: id ? "PUT" : "POST",
          body: JSON.stringify({
            ...Object.fromEntries(campos),
            visible: campos.has("visible"),
            generos: dividir("generos", ","),
            etiquetas: dividir("etiquetas", ","),
            recursos,
          }),
        }
      );

      guardar(resultado.id_videojuego);

    } catch (err) {
      setError((err as Error).message);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <form
      className="auth-formulario formulario-catalogo"
      onSubmit={enviar}
    >
      <h2>{id ? "Editar videojuego" : "Nuevo videojuego"}</h2>

      {CAMPOS.map(([campo, etiqueta]) => (
        <label key={campo}>
          {etiqueta}

          {campo.startsWith("descripcion") ? (
            <textarea
              required
              maxLength={campo.endsWith("corta") ? 200 : undefined}
              defaultValue={String(juego?.[campo] ?? "")}
              name={campo}
            />
          ) : (
            <input
              required
              name={campo}
              defaultValue={String(juego?.[campo] ?? "")}
              type={
                campo === "precio"
                  ? "number"
                  : campo === "fecha_lanzamiento"
                  ? "date"
                  : "text"
              }
              min={campo === "precio" ? 0 : undefined}
              step={campo === "precio" ? "0.01" : undefined}
            />
          )}
        </label>
      ))}

      <label>
        Géneros separados por comas
        <input
          name="generos"
          defaultValue={juego?.generos.join(", ")}
        />
      </label>

      <label>
        Etiquetas separadas por comas
        <input
          name="etiquetas"
          defaultValue={juego?.etiquetas.join(", ")}
        />
      </label>

      {["portada", "banner", "captura", "video"].map((tipo) => (
        <label key={tipo}>
          {tipo} (una URL por línea)

          <textarea
            name={tipo}
            defaultValue={juego?.recursos
              .filter(
                (r) => r.tipo_recurso.toLowerCase() === tipo
              )
              .map((r) => r.ruta_archivo)
              .join("\n")}
          />
        </label>
      ))}

      <label>
        <input
          type="checkbox"
          name="visible"
          defaultChecked={juego?.visible !== false}
        />
        Visible en la tienda
      </label>

      {error && <p role="alert">{error}</p>}

      <button className="auth-enviar" disabled={ocupado}>
        {ocupado ? "Guardando..." : "Guardar videojuego"}
      </button>
    </form>
  );
}

// Panel principal del administrador.
export default function AdminDashboard({
  token,
  salir
}: {
  token: string;
  salir: () => void;
}) {
  const [seccion, setSeccion] = useState("Resumen");
  const [datos, setDatos] = useState<Resumen | null>(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const [edicion, setEdicion] = useState<{
    id: number;
    juego: Juego | null;
  } | null>(null);

  const [version, setVersion] = useState(0);

  // Consultamos las estadísticas procesadas por Pandas.
  useEffect(() => {
    if (seccion !== "Resumen") return;

    const controlador = new AbortController();

    api<Resumen>("/admin/resumen", token, {
      signal: controlador.signal
    })
      .then((resultado) => {
        if (!controlador.signal.aborted) {
          setDatos(resultado);
        }
      })
      .catch((err: Error) => {
        if (!controlador.signal.aborted) {
          setError(err.message);
        }
      });

    return () => controlador.abort();
  }, [token, seccion]);

  // Registro de cuentas para soporte y administración.
  async function crear(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const formulario = evento.currentTarget;

    setError("");
    setMensaje("");
    setOcupado(true);

    try {
      const resultado = await api<{
        codigo_personal: string;
        correo_enviado: boolean;
      }>("/admin/personal", token, {
        method: "POST",
        body: JSON.stringify(
          Object.fromEntries(new FormData(formulario))
        ),
      });

      setMensaje(
        `Cuenta creada con código ${resultado.codigo_personal}. ${
          resultado.correo_enviado
            ? "Invitación enviada."
            : "Falló el envío de la invitación. Comparte el código para que el personal pueda solicitar la activación."
        }`
      );

      formulario.reset();
      setVersion((n) => n + 1);

    } catch (err) {
      setError((err as Error).message);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <main className="admin-pagina">

      <aside className="admin-sidebar">
        <img className="admin-logo" src={logo} alt="BabelGames" />
        <p className="admin-etiqueta">ADMINISTRACIÓN</p>
        <nav aria-label="Administración">
          {[["Resumen", "Estadísticas", "▦"], ["Personal", "Personal", "♙"],
            ["Clientes", "Clientes", "♧"], ["Catálogo", "Videojuegos", "◇"],
            ["Ventas", "Ventas", "▤"], ["Auditoría", "Auditoría", "☷"]].map(([nombre, titulo, icono]) => (
            <button type="button" key={nombre} aria-pressed={seccion === nombre}
              onClick={() => { setSeccion(nombre); setMensaje(""); setError(""); }}>
              <span aria-hidden="true">{icono}</span>{titulo}
            </button>
          ))}
        </nav>
        <button className="admin-salir" onClick={salir}>Cerrar sesión</button>
      </aside>
      <div className="admin-contenido">
        <header className="admin-cabecera">
          <p className="admin-etiqueta">BABELGAMES · ADMINISTRADOR</p>
          <h1>{seccion === "Resumen" ? "Panel de administración" : seccion === "Catálogo" ? "Videojuegos" : seccion}</h1>
        </header>

      {error && <p role="alert">{error}</p>}
      {mensaje && <p role="status">{mensaje}</p>}

      {/* Resumen estadístico con Recharts */}
      {seccion === "Resumen" && (
        datos ? (
          <EstadisticasAdmin datos={datos} />
        ) : (
          !error && <p>Cargando estadísticas...</p>
        )
      )}

      {/* Gestión de personal */}
      {seccion === "Personal" && (
        <section className="admin-panel">
          <h2>Alta de personal</h2>

          <form className="auth-formulario" onSubmit={crear}>
            <label>
              Nombre
              <input
                name="nombre"
                minLength={3}
                maxLength={50}
                required
              />
            </label>

            <label>
              Correo
              <input name="correo" type="email" required />
            </label>

            <label>
              Rol
              <select name="rol">
                <option>Soporte</option>
                <option>Administrador</option>
              </select>
            </label>

            <button
              className="auth-enviar"
              disabled={ocupado}
            >
              {ocupado
                ? "Creando cuenta..."
                : "Crear cuenta de personal"}
            </button>
          </form>

          <h2>Personal registrado</h2>

          <RegistroPaginado
            key={version}
            ruta="/admin/personal"
            token={token}
            columnas={[
              ["codigo_personal", "Código"],
              ["nombre_usuario", "Nombre"],
              ["correo", "Correo"],
              ["nombre_rol", "Rol"],
              ["estado", "Estado"]
            ]}
          />
        </section>
      )}

      {seccion === "Clientes" && (
        <section className="admin-panel">
          <h2>Directorio de clientes</h2>
          <RegistroPaginado key="clientes" ruta="/admin/clientes" token={token} buscador
            columnas={[["id_usuario", "ID"], ["nombre_usuario", "Cliente"], ["correo", "Correo"], ["estado_cuenta", "Cuenta activa"]]} />
        </section>
      )}
      {/* Gestión del catálogo */}
      {seccion === "Catálogo" && (
        <section className="admin-panel">

          <button
            type="button"
            onClick={() =>
              setEdicion({ id: 0, juego: null })
            }
          >
            Nuevo videojuego
          </button>

          <RegistroPaginado
            key={version}
            ruta="/admin/catalogo"
            token={token}
            columnas={[
              ["nombre", "Videojuego"],
              ["precio", "Precio"],
              ["visible", "Visible"]
            ]}
            seleccionar={(fila) => {
              const id = Number(fila.id_videojuego);

              api<Juego>(`/admin/catalogo/${id}`, token)
                .then((juego) => setEdicion({ id, juego }))
                .catch((err: Error) => setError(err.message));
            }}
          />

          {edicion && (
            <EditorCatalogo
              key={edicion.id}
              {...edicion}
              token={token}
              guardar={(id) => {
                setEdicion(null);
                setVersion((n) => n + 1);
                setMensaje(`Videojuego #${id} guardado.`);
              }}
            />
          )}
        </section>
      )}

      {/* Historial de ventas */}
      {seccion === "Ventas" && (
        <RegistroPaginado
          key="ventas"
          ruta="/admin/ventas"
          token={token}
          columnas={[
            ["id_compra", "Compra"],
            ["nombre_usuario", "Cliente"],
            ["total", "Total (S/)"],
            ["estado", "Estado"],
            ["fecha_compra", "Fecha"]
          ]}
        />
      )}

      {/* Registro de auditoría */}
      {seccion === "Auditoría" && (
        <RegistroPaginado
          key="auditoria"
          ruta="/admin/auditoria"
          token={token}
          columnas={[
            ["codigo_personal", "Código"],
            ["nombre_usuario", "Responsable"],
            ["nombre_rol", "Rol"],
            ["accion", "Acción"],
            ["descripcion", "Detalle"],
            ["fecha_accion", "Fecha"]
          ]}
        />
      )}

      </div>
    </main>
  );
}
