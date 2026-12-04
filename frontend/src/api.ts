export const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api").replace(/\/$/, "");

export async function api<T>(ruta: string, token?: string, opciones?: RequestInit): Promise<T> {
  const headers = new Headers(opciones?.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (opciones?.body) headers.set("Content-Type", "application/json");
  const respuesta = await fetch(API_URL + ruta, { ...opciones, headers });
  const datos = await respuesta.json();
  if (!respuesta.ok) throw new Error(datos.error || "No se pudo completar la solicitud");
  return datos as T;
}

export async function descargarComprobante(id: number, token: string) {
  const respuesta = await fetch(`${API_URL}/compras/${id}/comprobante`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!respuesta.ok) throw new Error("El comprobante no está disponible");
  const url = URL.createObjectURL(await respuesta.blob());
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `babelgames-compra-${id}.pdf`;
  enlace.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
