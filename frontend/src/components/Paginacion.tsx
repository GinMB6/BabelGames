export default function Paginacion({ pagina, hayMas, cambiar }: {
  pagina: number;
  hayMas: boolean;
  cambiar: (pagina: number) => void;
}) {
  if (pagina === 1 && !hayMas) return null;
  return <nav className="paginacion" aria-label="Paginación">
    <button type="button" onClick={() => cambiar(pagina - 1)} disabled={pagina <= 1}>Anterior</button>
    <span>Página {pagina}</span>
    <button type="button" onClick={() => cambiar(pagina + 1)} disabled={!hayMas}>Siguiente</button>
  </nav>;
}
