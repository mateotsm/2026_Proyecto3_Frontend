const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
const STORAGE_KEY = "traintrack.session";

export function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveSession(session) {
  if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  else localStorage.removeItem(STORAGE_KEY);
}

let onUnauthorized = () => {};
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export async function api(path, { method = "GET", body } = {}) {
  const token = loadSession()?.accessToken;
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        // Con FormData el navegador agrega solo el Content-Type (con el límite del multipart).
        ...(body && !(body instanceof FormData) && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body instanceof FormData ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    // Un 401 con token significa que la sesión venció.
    if (response.status === 401 && token) onUnauthorized();
    const message = [data?.message].flat().filter(Boolean).join(". ");
    throw new Error(message || `Error ${response.status}`);
  }
  return data;
}

/** Los archivos subidos vienen como ruta del servidor; los enlaces externos ya son absolutos. */
export const urlMedia = (url) => (url?.startsWith("/") ? `${BASE_URL}${url}` : url);
