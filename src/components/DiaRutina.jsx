import { GRUPOS_MUSCULARES, INTENSIDADES } from "../constants/catalogo";

function nuevoItem(exercise) {
  const base = { exerciseId: exercise.id, esDestacado: false, pesoSugeridoKg: "" };
  if (exercise.tipo === "AEROBICO") {
    return { ...base, series: 1, repeticiones: "", tiempoSegundos: 600, descansoSegundos: 60 };
  }
  const { series, repeticiones } = INTENSIDADES.MODERADA;
  return { ...base, intensidad: "MODERADA", series, repeticiones };
}

function Numero({ label, value, onChange, ...props }) {
  return (
    <label>
      {label}
      <input type="number" value={value} onChange={(e) => onChange(e.target.value)} {...props} />
    </label>
  );
}

export default function DiaRutina({ numero, dia, gruposOcupados, catalogo, onChange }) {
  const byId = new Map(catalogo.map((e) => [e.id, e]));
  const destacados = dia.ejercicios.filter((e) => e.esDestacado).length;
  const disponibles = catalogo.filter(
    (e) => e.tipo === "AEROBICO" || dia.gruposMusculares.includes(e.grupoMuscular),
  );

  const setEjercicios = (ejercicios) => onChange({ ...dia, ejercicios });
  const update = (index, changes) =>
    setEjercicios(dia.ejercicios.map((item, i) => (i === index ? { ...item, ...changes } : item)));

  function toggleGrupo(grupo) {
    const gruposMusculares = dia.gruposMusculares.includes(grupo)
      ? dia.gruposMusculares.filter((g) => g !== grupo)
      : [...dia.gruposMusculares, grupo];
    // Al quitar un grupo se quitan sus ejercicios de fuerza.
    const ejercicios = dia.ejercicios.filter((item) => {
      const exercise = byId.get(item.exerciseId);
      return exercise.tipo === "AEROBICO" || gruposMusculares.includes(exercise.grupoMuscular);
    });
    onChange({ gruposMusculares, ejercicios });
  }

  function move(index, step) {
    const next = [...dia.ejercicios];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setEjercicios(next);
  }

  return (
    <section className="card">
      <div className="day-header">
        <h2>Día {numero}</h2>
        <span className={destacados === 2 ? "success" : "hint"}>Destacados: {destacados}/2</span>
      </div>

      <fieldset>
        <legend>Grupos musculares</legend>
        <div className="checks">
          {Object.entries(GRUPOS_MUSCULARES).map(([value, label]) => (
            <label key={value} className="check">
              <input
                type="checkbox"
                checked={dia.gruposMusculares.includes(value)}
                disabled={gruposOcupados.has(value)}
                onChange={() => toggleGrupo(value)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <ol className="exercise-list">
        {dia.ejercicios.map((item, index) => {
          const exercise = byId.get(item.exerciseId);
          const fuerza = exercise.tipo === "FUERZA";
          const set = (field) => (value) => update(index, { [field]: value });
          return (
            <li key={item.key}>
              <div className="day-header">
                <strong>{index + 1}. {exercise.nombre}</strong>
                <div className="actions">
                  <button type="button" className="secondary" disabled={index === 0} onClick={() => move(index, -1)} aria-label="Subir">↑</button>
                  <button type="button" className="secondary" disabled={index === dia.ejercicios.length - 1} onClick={() => move(index, 1)} aria-label="Bajar">↓</button>
                  <button type="button" className="secondary" onClick={() => setEjercicios(dia.ejercicios.filter((_, i) => i !== index))}>Quitar</button>
                </div>
              </div>
              <div className="form-grid compact">
                {fuerza && (
                  <label>
                    Intensidad
                    <select
                      value={item.intensidad}
                      onChange={(e) => {
                        const { series, repeticiones } = INTENSIDADES[e.target.value];
                        update(index, { intensidad: e.target.value, series, repeticiones });
                      }}
                    >
                      {Object.entries(INTENSIDADES).map(([value, i]) => (
                        <option key={value} value={value}>{i.label} ({i.descanso} s)</option>
                      ))}
                    </select>
                  </label>
                )}
                <Numero label="Series" value={item.series} onChange={set("series")} min={1} max={20} required />
                <Numero label="Repeticiones" value={item.repeticiones} onChange={set("repeticiones")} min={1} max={1000} required={fuerza} />
                {!fuerza && (
                  <>
                    <Numero label="Tiempo (s)" value={item.tiempoSegundos} onChange={set("tiempoSegundos")} min={1} max={36000} />
                    <Numero label="Descanso (s)" value={item.descansoSegundos} onChange={set("descansoSegundos")} min={0} max={3600} required />
                  </>
                )}
                <Numero label="Peso sugerido (kg)" value={item.pesoSugeridoKg} onChange={set("pesoSugeridoKg")} min={0} max={999.99} step="0.01" />
              </div>
              <label className="check">
                <input
                  type="checkbox"
                  checked={item.esDestacado}
                  disabled={!item.esDestacado && destacados >= 2}
                  onChange={(e) => update(index, { esDestacado: e.target.checked })}
                />
                Destacado
              </label>
            </li>
          );
        })}
      </ol>

      <label>
        Agregar ejercicio
        <select
          value=""
          disabled={disponibles.length === 0}
          onChange={(e) =>
            setEjercicios([
              ...dia.ejercicios,
              { ...nuevoItem(byId.get(e.target.value)), key: `${Date.now()}-${Math.random()}` },
            ])
          }
        >
          <option value="">
            {disponibles.length ? "Elegir…" : "Elegí un grupo muscular o cargá ejercicios"}
          </option>
          {disponibles.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nombre} — {e.tipo === "AEROBICO" ? "Aeróbico" : GRUPOS_MUSCULARES[e.grupoMuscular]}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}
