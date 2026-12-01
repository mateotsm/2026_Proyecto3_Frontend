import GraficoLinea from "./GraficoLinea";

/** Qué falta para cumplir el objetivo, con las mismas reglas que el backend. */
function meta(item, objetivoTipo) {
  const { repeticionesObjetivo: reps, tiempoObjetivoSegundos: tiempo, pesoInicialKg: peso } = item;
  if (item.tipo === "AEROBICO") {
    return `Llegar a ${[tiempo && `${tiempo} s`, reps && `${reps} repeticiones`].filter(Boolean).join(" o ")}.`;
  }
  const inicial = peso == null ? "tu peso inicial" : `${peso} kg`;
  if (objetivoTipo === "FUERZA") {
    return `En una sesión posterior a la primera, superar ${inicial} llegando al fallo muscular.`;
  }
  if (peso === 0) return `Llegar a ${reps} repeticiones.`;
  return `Hacer ${reps} repeticiones con al menos ${inicial} hasta el fallo técnico.`;
}

const METRICAS = [
  { campo: "pesoMaxKg", titulo: "Peso máximo (kg)", unidad: " kg", tipo: "FUERZA" },
  { campo: "tiempoMaxSegundos", titulo: "Tiempo máximo (s)", unidad: " s", tipo: "AEROBICO" },
  { campo: "repeticionesMax", titulo: "Máximo de repeticiones", unidad: "" },
];

/** Evolución sesión a sesión de un ejercicio destacado (HU-23). */
export default function ProgresoDestacado({ item, objetivoTipo }) {
  return (
    <article className="card">
      <h3>Día {item.diaNumero}: {item.nombre}</h3>
      <span className={item.objetivoCumplido ? "badge active" : "badge"}>
        {item.objetivoCumplido ? "✓ Objetivo cumplido" : "En progreso"}
      </span>
      <p>{meta(item, objetivoTipo)}</p>
      {item.sesiones.length === 0 ? (
        <p>Todavía no registraste series de este ejercicio.</p>
      ) : (
        METRICAS.filter((m) => !m.tipo || m.tipo === item.tipo).map((m) => {
          const puntos = item.sesiones
            .filter((s) => s[m.campo] != null)
            .map((s) => ({ fecha: s.fecha, valor: s[m.campo] }));
          return (
            puntos.length > 0 && (
              <GraficoLinea key={m.campo} titulo={m.titulo} unidad={m.unidad} puntos={puntos} />
            )
          );
        })
      )}
    </article>
  );
}
