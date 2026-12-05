import { useEffect, useState } from "react";
import { api } from "../api";
import Paginacion from "./Paginacion";

type Registro = Record<string, string | number | boolean | null>;

export default function RegistroPaginado({ ruta, token, columnas, seleccionar, buscador = false, seleccionarBusqueda }: {
  ruta: string;
  token: string;
  columnas: [string, string][];
  buscador?: boolean;
  seleccionarBusqueda?: () => void;
  seleccionar?: (registro: Registro) => void;
}) {
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);
  const [datos, setDatos] = useState<{ registros: Registro[]; hay_mas: boolean } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controlador = new AbortController();
    api<{ registros: Registro[]; hay_mas: boolean }>(
      `${ruta}?pagina=${pagina}${buscador ? `&buscar=${encodeURIComponent(busqueda)}` : ""}`, token, { signal: controlador.signal }
    ).then((resultado) => {
      setDatos(resultado);
      setError("");
    }).catch((err: Error) => {
      if (!controlador.signal.aborted) setError(err.message);
    });
    return () => controlador.abort();
  }, [ruta, pagina, token, busqueda, buscador]);

  return <>
    {buscador && <input className="support-busqueda" aria-label="Buscar clientes" placeholder="Buscar por nombre, correo o ID..." value={busqueda} onChange={(e) => { setBusqueda(e.target.value); setPagina(1); setDatos(null); seleccionarBusqueda?.(); }} />}
    {error ? <p role="alert">{error}</p> : !datos ? <p role="status">Cargando…</p> : <>
    {datos.registros.length ? <div className="tabla-scroll"><table className="tabla-gestion">
      <thead><tr>{columnas.map(([clave, titulo]) => <th key={clave} scope="col">{titulo}</th>)}
        {seleccionar && <th scope="col">Acción</th>}</tr></thead>
      <tbody>{datos.registros.map((registro, indice) => <tr key={indice}>
        {columnas.map(([clave]) => <td key={clave}>{typeof registro[clave] === "boolean"
          ? registro[clave] ? "Sí" : "No" : registro[clave] ?? "—"}</td>)}
        {seleccionar && <td><button type="button" onClick={() => seleccionar(registro)}>Ver</button></td>}
      </tr>)}</tbody>
    </table></div> : <p>No hay registros.</p>}
    <Paginacion pagina={pagina} hayMas={datos.hay_mas} cambiar={setPagina} />
    </>}
  </>;
}
