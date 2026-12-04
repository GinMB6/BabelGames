import { useEffect, useState, type FormEvent } from "react";
import { api, API_URL } from "../api";

type Evidencia = { id_evidencia: number; nombre_archivo: string };

export default function EvidenciasReclamo({ id, token, editable = false }: {
  id: number; token: string; editable?: boolean;
}) {
  const ruta = `/reclamos/${id}/evidencias`;
  const [abierto, setAbierto] = useState(false);
  const [archivos, setArchivos] = useState<Evidencia[]>([]);
  const [mensaje, setMensaje] = useState("");
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    const controlador = new AbortController();
    api<{ evidencias: Evidencia[] }>(ruta, token, { signal: controlador.signal })
      .then((datos) => setArchivos(datos.evidencias)).catch((err: Error) => {
        if (!controlador.signal.aborted) setMensaje(err.message);
      });
    return () => controlador.abort();
  }, [abierto, ruta, token]);

  async function subir(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    setOcupado(true);
    setMensaje("");
    try {
      const respuesta = await fetch(API_URL + ruta, {
        method: "POST", headers: { Authorization: `Bearer ${token}` }, body: new FormData(formulario),
      });
      if (respuesta.status === 413) throw new Error("El máximo es 5 MB por archivo");
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error || "No se pudo subir el archivo");
      setArchivos((actuales) => [...actuales, datos]);
      formulario.reset();
    } catch (err) {
      setMensaje((err as Error).message);
    } finally {
      setOcupado(false);
    }
  }

  async function descargar(archivo: Evidencia) {
    try {
      const respuesta = await fetch(`${API_URL}${ruta}/${archivo.id_evidencia}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!respuesta.ok) throw new Error("No se pudo descargar el archivo");
      const url = URL.createObjectURL(await respuesta.blob());
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = archivo.nombre_archivo;
      enlace.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setMensaje((err as Error).message);
    }
  }

  return <details onToggle={(evento) => setAbierto(evento.currentTarget.open)}>
    <summary>Evidencias</summary>
    {archivos.length === 0 && <p>Sin archivos adjuntos.</p>}
    {archivos.map((archivo) => <div key={archivo.id_evidencia}>
      <button type="button" onClick={() => void descargar(archivo)}>{archivo.nombre_archivo}</button>
    </div>)}
    {editable && archivos.length < 5 && <form onSubmit={subir} className="auth-formulario">
      <label>Archivo JPG, PNG o PDF (hasta 5 MB)
        <input required type="file" name="archivo" accept="image/jpeg,image/png,application/pdf" />
      </label>
      <button type="submit" disabled={ocupado}>Adjuntar evidencia</button>
    </form>}
    {mensaje && <p role="status">{mensaje}</p>}
  </details>;
}
