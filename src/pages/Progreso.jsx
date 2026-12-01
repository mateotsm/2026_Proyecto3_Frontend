import { useEffect, useState } from "react";
import { api } from "../api/client";
import PesoImc from "../components/PesoImc";
import ProgresoDestacado from "../components/ProgresoDestacado";
import { OBJETIVOS } from "../constants/catalogo";

export default function Progreso() {
  const [datos, setDatos] = useState(null);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    Promise.all([api("/imc/me"), api("/workouts/progress")])
      .then(([imc, progreso]) => current && setDatos({ imc, progreso }))
      .catch((e) => current && setError(e.message));
    return () => {
      current = false;
    };
  }, [version]);

  if (error) {
    return (
      <div className="card form">
        <p className="error" role="alert">{error}</p>
        <button type="button" onClick={() => { setError(""); setVersion((v) => v + 1); }}>
          Reintentar
        </button>
      </div>
    );
  }
  if (!datos) return <p>Cargando…</p>;

  const { imc, progreso } = datos;

  // La respuesta reemplaza la medición del mismo día, si la había.
  const agregarMedicion = (record) =>
    setDatos((actual) => ({
      ...actual,
      imc: {
        ...actual.imc,
        fecha: record.fechaRegistro,
        records: [
          ...actual.imc.records.filter((r) => r.fechaRegistro !== record.fechaRegistro),
          record,
        ],
      },
    }));

  return (
    <div className="workout">
      <h1>Mi progreso</h1>
      <PesoImc {...imc} onSaved={agregarMedicion} />

      <h2>Ejercicios destacados</h2>
      {progreso.ejercicios.length === 0 ? (
        <p className="card">Todavía no tenés una rutina activa.</p>
      ) : (
        <>
          <p>Objetivo de tu rutina: {OBJETIVOS[progreso.objetivoTipo]}</p>
          {progreso.ejercicios.map((item) => (
            <ProgresoDestacado key={item.routineExerciseId} item={item} objetivoTipo={progreso.objetivoTipo} />
          ))}
        </>
      )}
    </div>
  );
}
