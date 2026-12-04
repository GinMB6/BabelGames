import { useState, type FormEvent } from "react";
import { api } from "../api";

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

type Verificacion = { verificacion: string; proposito: "registro" | "login" | "activacion" };
type Sesion = { usuario: UsuarioSesion; token: string };

export default function Autenticacion({ modoInicial, volver, alAutenticar }: Props) {
  const [modo, setModo] = useState(modoInicial);
  const [verificacion, setVerificacion] = useState<Verificacion | null>(null);
  const [identificador, setIdentificador] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const personal = /^[AT]\d+$/i.test(identificador.trim());

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError("");
    setCargando(true);
    const campos = Object.fromEntries(new FormData(evento.currentTarget));
    try {
      if (verificacion) {
        const sesion = await api<Sesion>("/auth/verificar", undefined, {
          method: "POST", body: JSON.stringify({ ...verificacion, ...campos }),
        });
        alAutenticar(sesion.usuario, sesion.token);
      } else {
        setVerificacion(await api<Verificacion>(`/auth/${modo}`, undefined, {
          method: "POST", body: JSON.stringify(campos),
        }));
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCargando(false);
    }
  }

  const registro = modo === "registro";
  return (
    <main className="auth-pagina">
      <div className="auth-contenedor">
        <button className="detalle-volver" onClick={volver}>← Volver a la tienda</button>
        <div className="auth-tarjeta">
          <h1>{verificacion ? "Verifica tu correo" : registro ? "Crear cuenta" : "Iniciar sesión"}</h1>
          {verificacion && <p>Ingresa el código de seis dígitos que enviamos a tu correo.</p>}
          <form key={verificacion?.verificacion || modo} className="auth-formulario" onSubmit={enviar}>
            {verificacion ? <>
              <label>Código
                <input name="codigo" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required />
              </label>
              {verificacion.proposito === "activacion" && <label>Crea tu contraseña
                <input name="contrasena" type="password" autoComplete="new-password" minLength={8} required />
              </label>}
            </> : <>
              {registro && <label>Nombre de usuario
                <input name="nombre_usuario" autoComplete="username" minLength={3} maxLength={50} required />
              </label>}
              <label>{registro ? "Correo electrónico" : "Correo o código de personal"}
                <input name="correo" type={registro ? "email" : "text"} value={identificador}
                  onChange={(e) => setIdentificador(e.target.value)} autoComplete={registro ? "email" : "username"} required />
              </label>
              <label>Contraseña
                <input name="contrasena" type="password" minLength={registro ? 8 : undefined}
                  autoComplete={registro ? "new-password" : "current-password"} required={registro || !personal} />
              </label>
              {!registro && personal && <p>Si es tu primer acceso, puedes dejar la contraseña vacía.</p>}
              {registro && <label>Fecha de nacimiento
                <input name="fecha_nacimiento" type="date" max={new Date().toISOString().slice(0, 10)} required />
              </label>}
            </>}
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-enviar" disabled={cargando}>
              {cargando ? "Procesando…" : verificacion ? "Verificar" : registro ? "Crear cuenta" : "Continuar"}
            </button>
          </form>
          <div className="auth-cambiar">
            <button type="button" disabled={cargando} onClick={() => {
              if (verificacion) setVerificacion(null);
              else { setModo(registro ? "login" : "registro"); setIdentificador(""); }
              setError("");
            }}>
              {verificacion ? "Volver para solicitar otro código" : registro ? "Inicia sesión" : "Regístrate"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
