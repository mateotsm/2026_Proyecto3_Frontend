const KEY = "traintrack.theme";

/** Tema guardado; si no hay, el que prefiere el sistema. */
export function temaInicial() {
  try {
    const guardado = localStorage.getItem(KEY);
    if (guardado === "dark" || guardado === "light") return guardado;
  } catch {
    // Sin almacenamiento (modo privado): se usa la preferencia del sistema.
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function aplicarTema(tema, guardar = true) {
  document.documentElement.dataset.theme = tema;
  if (!guardar) return;
  try {
    localStorage.setItem(KEY, tema);
  } catch {
    // La elección vale para esta visita aunque no se pueda recordar.
  }
}
