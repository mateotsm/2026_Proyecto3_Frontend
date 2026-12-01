import { useEffect, useState } from "react";
import { api } from "../api/client";
import { GRUPOS_MUSCULARES } from "../constants/catalogo";
import { formatearFecha } from "../utils/fechas";

/** HU-12: constancia de cada cliente. */
export default function Asistencias() {
  const [clientes, setClientes] = useState([]);
  const [filtro, setFiltro] = useState({ clienteId: "", desde: "", hasta: "" });
  const [reporte, setReporte] = useState(null);
  const [fallo, setFallo] = useState(null);
  const [errorClientes, setErrorClientes] = useState("");

  const consulta = new URLSearchParams(
    Object.entries(filtro).filter(([, value]) => value),
  ).toString();

  useEffect(() => {
    api("/users/clientes")
      .then(setClientes)
      .catch((e) => setErrorClientes(e.message));
  }, []);

  useEffect(() => {
    if (!filtro.clienteId) return;
    // Ignora la respuesta si mientras tanto cambió el filtro.
    let current = true;
    api(`/workouts/attendance?${consulta}`)
      .then((data) => current && setReporte({ consulta, ...data }))
      .catch((e) => current && setFallo({ consulta, mensaje: e.message }));
    return () => {
      current = false;
    };
  }, [consulta, filtro.clienteId]);

  const cambiar = (campo) => (e) => {
    setFallo(null);
    setFiltro({ ...filtro, [campo]: e.target.value });
  };
  const error = errorClientes || (fallo?.consulta === consulta ? fallo.mensaje : "");
  const actual = reporte?.consulta === consulta ? reporte : null;

  return (
    <div className="report">
      <h1>Asistencias</h1>
      <p>Entrenamientos registrados por cada cliente.</p>

      <div className="card form form-grid">
        <label className="full">
          Cliente
          <select value={filtro.clienteId} onChange={cambiar("clienteId")}>
            <option value="">Elegir…</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre} ({c.email})</option>
            ))}
          </select>
        </label>
        <label>
          Desde
          <input type="date" value={filtro.desde} onChange={cambiar("desde")} />
        </label>
        <label>
          Hasta
          <input type="date" value={filtro.hasta} onChange={cambiar("hasta")} />
        </label>
        {error && <p className="error full" role="alert">{error}</p>}
      </div>

      {filtro.clienteId && !error && !actual && <p>Cargando…</p>}
      {filtro.clienteId && actual && (
        <>
          <dl className="stats">
            <div><dt>Días asistidos</dt><dd>{actual.resumen.asistencias}</dd></div>
            <div><dt>Entrenamientos</dt><dd>{actual.resumen.entrenamientos}</dd></div>
            <div><dt>Completos</dt><dd>{actual.resumen.completos}</dd></div>
          </dl>
          {actual.sesiones.length === 0 ? (
            <p className="card">No hay asistencias en este período.</p>
          ) : (
            <div className="card table-wrap">
              <table>
                <thead>
                  <tr><th>Fecha</th><th>Día</th><th>Series</th><th>Estado</th></tr>
                </thead>
                <tbody>
                  {actual.sesiones.map((s) => (
                    <tr key={s.id}>
                      <td>{formatearFecha(s.fecha)}</td>
                      <td>
                        {s.diaNumero}: {s.gruposMusculares.map((g) => GRUPOS_MUSCULARES[g]).join(", ")}
                      </td>
                      <td>{s.seriesRegistradas} de {s.seriesPlanificadas}</td>
                      <td>
                        <span className={s.completo ? "badge active" : "badge warning"}>
                          {s.completo ? "Completo" : "Incompleto"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
