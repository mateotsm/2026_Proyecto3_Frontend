import { useState } from "react";
import { INTENSIDADES, TIPOS_FALLO } from "../constants/catalogo";
import { resumenSerie } from "../utils/pauta";
import FormularioSerie from "./FormularioSerie";
import MediaEjercicio from "./MediaEjercicio";

/** Un ejercicio planificado (HU-16) con las series de hoy (HU-17 y HU-18). */
export default function EjercicioSesion({ item, registradas, habilitado, onSaved }) {
  const [editando, setEditando] = useState(null);
  const porNumero = new Map(registradas.map((log) => [log.numeroSerie, log]));
  const numeros = Array.from({ length: item.series }, (_, i) => i + 1);
  const siguiente = numeros.find((n) => !porNumero.has(n));
  const abierta = habilitado ? (editando ?? siguiente) : null;
  const esFuerza = item.exercise.tipo === "FUERZA";

  const plan = [
    ["Series", item.series],
    ["Repeticiones", item.repeticiones],
    ["Tiempo", item.tiempoSegundos && `${item.tiempoSegundos} s`],
    ["Carga sugerida", item.pesoSugeridoKg != null ? `${item.pesoSugeridoKg} kg` : null],
    ["Intensidad", item.intensidad && INTENSIDADES[item.intensidad].label],
    ["Descanso", `${item.descansoSegundos} s`],
  ].filter(([, value]) => value != null);

  return (
    <article className={item.esDestacado ? "card exercise-card featured" : "card exercise-card"}>
      <h2>{item.orden}. {item.exercise.nombre}</h2>
      {item.esDestacado && <span className="badge">★ Destacado</span>}
      {item.exercise.descripcion && <p>{item.exercise.descripcion}</p>}
      {item.exercise.mediaUrl && (
        <details className="media-details">
          <summary>Ver cómo se hace</summary>
          <MediaEjercicio ejercicio={item.exercise} />
        </details>
      )}

      <dl className="plan">
        {plan.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <p className={siguiente ? undefined : "success"}>
        {siguiente ? `${porNumero.size} de ${item.series} series registradas` : "✓ Ejercicio completo"}
      </p>

      {numeros.map((n) => {
        const log = porNumero.get(n);
        if (n === abierta) {
          return (
            <FormularioSerie
              key={n}
              item={item}
              numero={n}
              guardada={log}
              anterior={porNumero.get(n - 1)}
              onSaved={(result) => {
                setEditando(null);
                onSaved(result);
              }}
              onCancel={editando ? () => setEditando(null) : undefined}
            />
          );
        }
        if (!log) {
          return <div key={n} className="set-row pending">Serie {n}: pendiente</div>;
        }
        return (
          <div key={n} className="set-row">
            <span>
              <strong>Serie {n}:</strong> {resumenSerie(log, esFuerza)}
              {log.tipoFallo !== "NINGUNO" && ` · Fallo ${TIPOS_FALLO[log.tipoFallo].toLowerCase()}`}
            </span>
            {habilitado && (
              <button type="button" className="secondary" onClick={() => setEditando(n)} aria-label={`Editar serie ${n}`}>
                Editar
              </button>
            )}
          </div>
        );
      })}
    </article>
  );
}
