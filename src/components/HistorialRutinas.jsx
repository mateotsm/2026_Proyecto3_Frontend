import { GRUPOS_MUSCULARES, INTENSIDADES, OBJETIVOS } from "../constants/catalogo";
import { formatearFecha } from "../utils/fechas";

const pauta = (item) =>
  [
    `${item.series} ${item.series === 1 ? "serie" : "series"}`,
    item.repeticiones && `${item.repeticiones} rep.`,
    item.tiempoSegundos && `${item.tiempoSegundos} s`,
    item.pesoSugeridoKg != null && `${item.pesoSugeridoKg} kg`,
    item.intensidad && INTENSIDADES[item.intensidad].label,
    `descanso ${item.descansoSegundos} s`,
  ]
    .filter(Boolean)
    .join(" · ");

export default function HistorialRutinas({ rutinas }) {
  if (rutinas.length === 0) {
    return <p className="card">Este cliente todavía no tiene rutinas.</p>;
  }
  return rutinas.map((rutina) => (
    <details key={rutina.id} className="card" open={rutina.activa}>
      <summary>
        <strong>
          {formatearFecha(rutina.fechaInicio)} al {formatearFecha(rutina.fechaFin)}
        </strong>
        <span className={rutina.activa ? "badge active" : "badge"}>
          {rutina.activa ? "Activa" : "Anterior"}
        </span>
      </summary>
      <p>
        Objetivo: {OBJETIVOS[rutina.objetivoTipo]}
        {rutina.imcObjetivo != null && ` · IMC objetivo ${rutina.imcObjetivo}`}
        {rutina.objetivoDescripcion && ` · ${rutina.objetivoDescripcion}`}
      </p>
      {rutina.dias.map((dia) => (
        <div key={dia.id}>
          <h3>
            Día {dia.diaNumero}: {dia.gruposMusculares.map((g) => GRUPOS_MUSCULARES[g]).join(", ")}
          </h3>
          <ol>
            {dia.ejercicios.map((item) => (
              <li key={item.id}>
                {item.esDestacado && <span title="Destacado">★ </span>}
                <strong>{item.exercise.nombre}</strong>: {pauta(item)}
              </li>
            ))}
          </ol>
        </div>
      ))}
    </details>
  ));
}
