import { api } from "../api/client";

export const MAX_MB = 20;
export const FORMATOS = "image/jpeg,image/png,image/gif,image/webp,video/mp4,video/webm";

/** Id del video en enlaces watch?v=, youtu.be/, shorts/ y embed/. */
export function youtubeId(enlace) {
  try {
    const url = new URL(enlace);
    const id =
      url.hostname === "youtu.be"
        ? url.pathname.slice(1)
        : (url.searchParams.get("v") ?? url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1] ?? "");
    return /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/**
 * Convierte lo elegido en el formulario en la URL que espera la API:
 * sube el archivo si hay uno, usa el enlace tal cual, o devuelve null si no hay multimedia.
 */
export async function resolverMedia({ modo, archivo, enlace }) {
  if (modo === "archivo") {
    if (!archivo) throw new Error("Elegí un archivo o cambiá la opción de multimedia");
    if (archivo.size > MAX_MB * 1024 * 1024) {
      throw new Error(`El archivo supera los ${MAX_MB} MB`);
    }
    const datos = new FormData();
    datos.append("archivo", archivo);
    const { mediaUrl } = await api("/exercises/media", { method: "POST", body: datos });
    return mediaUrl;
  }
  if (modo === "enlace") {
    if (!enlace.trim()) throw new Error("Pegá el enlace o cambiá la opción de multimedia");
    return enlace.trim();
  }
  return null;
}
