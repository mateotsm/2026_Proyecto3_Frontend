import { useState } from "react";
import { api } from "../api/client";
import { CLASIFICACIONES_IMC } from "../constants/catalogo";
import { formatearFecha } from "../utils/fechas";
import GraficoLinea from "./GraficoLinea";

const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

/** Registro semanal de peso (HU-20, HU-21) y evolución del IMC (HU-22). */
export default function PesoImc({ fecha, records, rutina, onSaved }) {
  const [peso, setPeso] = useState("");
  const [vista, setVista] = useState(rutina ? "rutina" : "anio");
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState({ error: "", ok: "" });

  const ultimo = records.at(-1);
  const deHoy = ultimo?.fechaRegistro === fecha;
  const meta = rutina?.imcObjetivo ?? null;
  const anio = fecha.slice(0, 4);
  const visibles = records.filter((r) =>
    vista === "rutina" && rutina
      ? r.fechaRegistro >= rutina.fechaInicio && r.fechaRegistro <= rutina.fechaFin
      : r.fechaRegistro.startsWith(anio),
  );

  async function guardar(event) {
    event.preventDefault();
    setEnviando(true);
    setMensaje({ error: "", ok: "" });
    try {
      const record = await api("/imc", { method: "POST", body: { pesoKg: Number(peso) } });
      setPeso("");
      setMensaje({ error: "", ok: `Guardado: IMC ${record.imcCalculado}` });
      onSaved(record);
    } catch (e) {
      setMensaje({ error: e.message, ok: "" });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <form className="card form" onSubmit={guardar}>
        <h2>Peso e IMC</h2>
        {ultimo && !deHoy && diasEntre(ultimo.fechaRegistro, fecha) >= 7 && (
          <p className="hint">Ya pasó una semana desde tu última medición.</p>
        )}
        <label>
          {deHoy ? "Corregir el peso de hoy (kg)" : "Peso de hoy (kg)"}
          <input
            type="number"
            inputMode="decimal"
            min="20"
            max="400"
            step="0.01"
            required
            value={peso}
            onChange={(e) => setPeso(e.target.value)}
            placeholder={ultimo ? String(ultimo.pesoKg) : "Ej.: 74.5"}
          />
        </label>
        <button type="submit" disabled={enviando}>
          {enviando ? "Guardando…" : "Registrar peso"}
        </button>
        {mensaje.error && <p className="error" role="alert">{mensaje.error}</p>}
        {mensaje.ok && <p className="success" role="status">{mensaje.ok}</p>}
      </form>

      <section className="card">
        {!ultimo ? (
          <p>Registrá tu peso para ver tu IMC y su evolución.</p>
        ) : (
          <>
            <p>Última medición: {formatearFecha(ultimo.fechaRegistro)}</p>
            <dl className="stats">
              <div><dt>Peso</dt><dd>{ultimo.pesoKg} kg</dd></div>
              <div><dt>IMC</dt><dd>{ultimo.imcCalculado}</dd></div>
              <div>
                <dt>Estado</dt>
                <dd>
                  <span className={ultimo.clasificacion === "NORMAL" ? "badge active" : "badge warning"}>
                    {CLASIFICACIONES_IMC[ultimo.clasificacion]}
                  </span>
                </dd>
              </div>
            </dl>
            {meta != null && (
              <p>
                Meta de tu rutina: <strong>{meta}</strong>. Diferencia actual:{" "}
                {Math.abs(Math.round((ultimo.imcCalculado - meta) * 100) / 100)} puntos.
              </p>
            )}

            {rutina && (
              <div className="day-tabs periodo">
                {[["rutina", "Rutina actual"], ["anio", `Año ${anio}`]].map(([valor, label]) => (
                  <button
                    key={valor}
                    type="button"
                    className={vista === valor ? undefined : "secondary"}
                    aria-pressed={vista === valor}
                    onClick={() => setVista(valor)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            {visibles.length ? (
              <GraficoLinea
                key={vista}
                titulo="Evolución del IMC"
                puntos={visibles.map((r) => ({ fecha: r.fechaRegistro, valor: r.imcCalculado }))}
                meta={meta}
              />
            ) : (
              <p>No hay mediciones en este período.</p>
            )}
            <p><small>El IMC es una referencia general y no reemplaza una evaluación profesional.</small></p>
          </>
        )}
      </section>
    </>
  );
}
