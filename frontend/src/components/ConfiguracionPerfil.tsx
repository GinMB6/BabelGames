import { useEffect, useState, type FormEvent } from "react";
import { api } from "../api";

type Perfil = { telefono: string; pais: string; descripcion: string };

export default function ConfiguracionPerfil({ token }: { token: string }) {
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [estado, setEstado] = useState("");
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    const controlador = new AbortController();
    api<Perfil>("/auth/perfil", token, { signal: controlador.signal }).then(setPerfil).catch((err: Error) => {
      if (!controlador.signal.aborted) setEstado(err.message);
    });
    return () => controlador.abort();
  }, [token]);

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setOcupado(true);
    setEstado("");
    try {
      const datos = await api<{ mensaje: string }>("/auth/perfil", token, {
        method: "PATCH", body: JSON.stringify(Object.fromEntries(new FormData(evento.currentTarget))),
      });
      setEstado(datos.mensaje);
    } catch (err) {
      setEstado((err as Error).message);
    } finally {
      setOcupado(false);
    }
  }

  return <>
    {estado && <p role="status">{estado}</p>}
    {perfil && <form className="auth-formulario" onSubmit={guardar}>
      <label>Teléfono<input name="telefono" type="tel" maxLength={20} defaultValue={perfil.telefono} /></label>
      <label>País<input name="pais" maxLength={80} defaultValue={perfil.pais} /></label>
      <label>Descripción<textarea name="descripcion" maxLength={500} defaultValue={perfil.descripcion} /></label>
      <button className="auth-enviar" disabled={ocupado}>Guardar perfil</button>
    </form>}
  </>;
}
