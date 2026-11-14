
import { useState, type FormEvent } from "react";

export interface UsuarioSesion {
  id_usuario: number;
  nombre_usuario: string;
  correo: string;
  rol: string;
}

interface Props {
  modoInicial: "login" | "registro";
  volver: () => void;
  alAutenticar: (usuario: UsuarioSesion, token: string) => void;
}

function Autenticacion({ modoInicial, volver, alAutenticar }: Props) {
  const [modo, setModo] = useState(modoInicial);
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [fecha, setFecha] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError("");
    setCargando(true);

    try {
      const respuesta = await fetch(
        `http://127.0.0.1:5000/api/auth/${modo === "login" ? "login" : "registro"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            modo === "login"
              ? { correo, contrasena }
              : {
                  nombre_usuario: nombre,
                  correo,
                  contrasena,
                  fecha_nacimiento: fecha
                }
          )
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.error || "Ocurrió un error");
      }

      alAutenticar(datos.usuario, datos.token);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error de conexión"
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="auth-pagina">
      <div className="auth-contenedor">
        <button className="detalle-volver" onClick={volver}>
          ← Volver a la tienda
        </button>

        <div className="auth-tarjeta">
          <span className="section-tag">BABELGAMES</span>
          <h1>
            {modo === "login" ? "Iniciar sesión" : "Crear cuenta"}
          </h1>
          <p className="auth-subtitulo">
            {modo === "login"
              ? "Bienvenido de nuevo a BabelGames."
              : "Regístrate y comienza tu aventura."}
          </p>

          <form onSubmit={enviar} className="auth-formulario">
            {modo === "registro" && (
              <label>
                Nombre de usuario
                <input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  minLength={3}
                  maxLength={50}
                  required
                />
              </label>
            )}

            <label>
              Correo electrónico
              <input
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                required
              />
            </label>

            <label>
              Contraseña
              <input
                type="password"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                minLength={modo === "registro" ? 8 : undefined}
                required
              />
            </label>

            {modo === "registro" && (
              <label>
                Fecha de nacimiento
                <input
                  type="date"
                  value={fecha}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setFecha(e.target.value)}
                  required
                />
              </label>
            )}

            {error && <p className="auth-error">{error}</p>}

            <button
              className="auth-enviar"
              type="submit"
              disabled={cargando}
            >
              {cargando
                ? "Procesando..."
                : modo === "login"
                  ? "Iniciar sesión"
                  : "Crear cuenta"}
            </button>
          </form>

          <p className="auth-cambiar">
            {modo === "login"
              ? "¿Todavía no tienes una cuenta?"
              : "¿Ya tienes una cuenta?"}{" "}
            <button
              type="button"
              onClick={() => {
                setModo(modo === "login" ? "registro" : "login");
                setError("");
              }}
            >
              {modo === "login" ? "Regístrate" : "Inicia sesión"}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}

export default Autenticacion;
