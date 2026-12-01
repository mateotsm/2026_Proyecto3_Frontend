import { useState } from "react";
import { api } from "../api/client";
import { TIPOS_FALLO } from "../constants/catalogo";
import { valoresIniciales } from "../utils/pauta";

function Campo({ label, name, values, onChange, ...props }) {
  return (
    <label>
      {label}
      <input
        type="number"
        min="0"
        value={values[name]}
        onChange={(e) => onChange({ ...values, [name]: e.target.value })}
        onFocus={(e) => e.target.select()}
        {...props}
      />
    </label>
  );
}

/** Carga de una serie. Viene completado para que lo habitual sea un solo toque. */
export default function FormularioSerie({ item, numero, guardada, anterior, onSaved, onCancel }) {
  const esFuerza = item.exercise.tipo === "FUERZA";
  const [values, setValues] = useState(() => valoresIniciales(item, guardada ?? anterior));
  const [tipoFallo, setTipoFallo] = useState(guardada?.tipoFallo ?? "NINGUNO");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  async function guardar(event) {
    event.preventDefault();
    setEnviando(true);
    setError("");
    const realizado = Object.fromEntries(
      Object.entries(values)
        .filter(([name, value]) => value !== "" && (esFuerza ? name !== "tiempoRealSegundos" : name !== "pesoRealKg"))
        .map(([name, value]) => [name, Number(value)]),
    );
    try {
      const result = await api("/workouts/sets", {
        method: "POST",
        body: { routineExerciseId: item.id, numeroSerie: numero, tipoFallo, ...realizado },
      });
      onSaved(result);
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  return (
    <form className="form set-form" onSubmit={guardar}>
      <strong>Serie {numero} de {item.series}</strong>
      <div className="set-inputs">
        {esFuerza ? (
          <>
            <Campo label="Peso (kg)" name="pesoRealKg" values={values} onChange={setValues} step="0.01" max="999.99" inputMode="decimal" required />
            <Campo label="Repeticiones" name="repeticionesReales" values={values} onChange={setValues} max="1000" inputMode="numeric" required />
          </>
        ) : (
          <>
            <Campo label="Tiempo (segundos)" name="tiempoRealSegundos" values={values} onChange={setValues} min="1" max="36000" inputMode="numeric" required={!values.repeticionesReales} />
            <Campo label="Repeticiones" name="repeticionesReales" values={values} onChange={setValues} max="1000" inputMode="numeric" />
          </>
        )}
      </div>
      <fieldset>
        <legend>¿Llegaste al fallo?</legend>
        <div className="segmented">
          {Object.entries(TIPOS_FALLO).map(([value, label]) => (
            <label key={value}>
              <input
                type="radio"
                name={`fallo-${item.id}`}
                value={value}
                checked={tipoFallo === value}
                onChange={() => setTipoFallo(value)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" disabled={enviando}>
        {enviando ? "Guardando…" : guardada ? "Guardar cambios" : "Guardar serie"}
      </button>
      {onCancel && (
        <button type="button" className="secondary" onClick={onCancel}>Cancelar</button>
      )}
    </form>
  );
}
