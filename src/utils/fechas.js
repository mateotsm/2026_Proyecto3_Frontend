const pad = (n) => String(n).padStart(2, "0");

/** Fecha local en formato AAAA-MM-DD, desplazada `days` días desde hoy. */
export function fechaISO(days = 0) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const formatearFecha = (iso) => iso?.split("-").reverse().join("/") ?? "—";
