import { useState } from "react";
import RegistroPaginado from "./RegistroPaginado";

export default function HistorialReclamo({ id, token }: { id: number; token: string }) {
  const [abierto, setAbierto] = useState(false);
  return <details onToggle={(e) => setAbierto(e.currentTarget.open)}>
    <summary>Historial de estado</summary>
    {abierto && <RegistroPaginado ruta={`/reclamos/${id}/historial`} token={token}
      columnas={[["fecha_accion", "Fecha"], ["estado_anterior", "Anterior"], ["estado_nuevo", "Nuevo"]]} />}
  </details>;
}
