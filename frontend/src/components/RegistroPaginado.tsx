import { useEffect, useState } from "react";
import { api } from "../api";
import Paginacion from "./Paginacion";

type Registro = Record<string, string | number | boolean | null>;

export default function RegistroPaginado({ ruta, token, columnas, seleccionar }: {
  ruta: string;
  token: string;
  columnas: [string, string][];
  seleccionar?: (registro: Registro) => void;
}) {
  const [pagina, setPagina] = useState(1);
  const [datos, setDatos] = useState<{ registros: Registro[]; hay_mas: boolean } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controlador = new AbortController();
    api<{ registros: Registro[]; hay_mas: boolean }>(
      `${ruta}?pagina=${pagina}`, token, { signal: controlador.signal }
    ).then((resultado) => {
      setDatos(resultado);
      setError("");
    }).catch((err: Error) => {
      if (!controlador.signal.aborted) setError(err.message);
    });
    return () => controlador.abort();
  }, [ruta, pagina, token]);

  if (error) return <p role="alert">{error}</p>;
  if (!datos) return <p role="status">Cargando…</p>;
  return <>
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
  </>;
}
