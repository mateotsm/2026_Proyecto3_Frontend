import { useState } from "react";
import { api } from "../api/client";
import { OBJETIVOS } from "../constants/catalogo";
import { fechaISO } from "../utils/fechas";
import DiaRutina from "./DiaRutina";

const diaVacio = () => ({ gruposMusculares: [], ejercicios: [] });
const numero = (value) => (value === "" || value == null ? undefined : Number(value));

function prepararDia({ gruposMusculares, ejercicios }) {
  return {
    gruposMusculares,
    ejercicios: ejercicios.map((item) => ({
      exerciseId: item.exerciseId,
      esDestacado: item.esDestacado,
      intensidad: item.intensidad,
      series: numero(item.series),
      repeticiones: numero(item.repeticiones),
      tiempoSegundos: numero(item.tiempoSegundos),
      descansoSegundos: numero(item.descansoSegundos),
      pesoSugeridoKg: numero(item.pesoSugeridoKg),
    })),
  };
}

export default function NuevaRutina({ clienteId, catalogo, onSaved }) {
  const [datos, setDatos] = useState(() => ({
    fechaInicio: fechaISO(),
    fechaFin: fechaISO(30),
    objetivoTipo: "FUERZA",
    objetivoDescripcion: "",
    imcObjetivo: "",
  }));
  const [dias, setDias] = useState(() => [diaVacio(), diaVacio(), diaVacio()]);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const field = (name) => ({
    value: datos[name],
    onChange: (e) => setDatos({ ...datos, [name]: e.target.value }),
  });

  const changeCount = (count) =>
    setDias(Array.from({ length: count }, (_, i) => dias[i] ?? diaVacio()));

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSending(true);
    try {
      await api("/routines", {
        method: "POST",
        body: {
          ...datos,
          clienteId,
          objetivoDescripcion: datos.objetivoDescripcion || undefined,
          imcObjetivo: numero(datos.imcObjetivo),
          dias: dias.map(prepararDia),
        },
      });
      onSaved();
    } catch (e) {
      setError(e.message);
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="card form form-grid">
        <h2>Nueva rutina</h2>
        <label>
          Fecha de inicio
          <input type="date" required {...field("fechaInicio")} />
        </label>
        <label>
          Fecha de fin
          <input type="date" required {...field("fechaFin")} />
        </label>
        <label>
          Objetivo
          <select {...field("objetivoTipo")}>
            {Object.entries(OBJETIVOS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          IMC objetivo (opcional)
          <input type="number" min={10} max={60} step="0.01" {...field("imcObjetivo")} />
        </label>
        <label>
          Días por semana
          <select value={dias.length} onChange={(e) => changeCount(Number(e.target.value))}>
            {[2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </label>
        <label className="full">
          Detalle del objetivo (opcional)
          <textarea rows={2} maxLength={500} {...field("objetivoDescripcion")} />
        </label>
      </div>

      {dias.map((dia, index) => (
        <DiaRutina
          key={index}
          numero={index + 1}
          dia={dia}
          catalogo={catalogo}
          gruposOcupados={new Set(dias.filter((_, i) => i !== index).flatMap((d) => d.gruposMusculares))}
          onChange={(next) => setDias(dias.map((d, i) => (i === index ? next : d)))}
        />
      ))}

      {error && <p className="error card" role="alert">{error}</p>}
      <button disabled={sending}>{sending ? "Guardando…" : "Guardar rutina"}</button>
    </form>
  );
}
