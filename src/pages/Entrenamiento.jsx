import { useEffect, useState } from "react";
import { api } from "../api/client";
import EjercicioSesion from "../components/EjercicioSesion";
import { GRUPOS_MUSCULARES, OBJETIVOS } from "../constants/catalogo";
import { formatearFecha } from "../utils/fechas";

const cargar = () =>
  Promise.all([api("/routines/me/active"), api("/workouts/today")]).then(
    ([{ rutina }, hoy]) => ({ rutina, ...hoy }),
  );

export default function Entrenamiento() {
  const [datos, setDatos] = useState(null);
  const [diaElegido, setDiaElegido] = useState(null);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    cargar()
      .then((data) => {
        if (!current) return;
        setError("");
        setDatos(data);
      })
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

  const { rutina, fecha, sessions } = datos;
  if (!rutina) {
    return (
      <div className="workout">
        <h1>Mi entrenamiento</h1>
        <p className="card">Todavía no tenés una rutina activa. Pedísela a tu entrenador.</p>
      </div>
    );
  }

  // Arranca en el día que ya se está entrenando hoy; si no hay, en el primero.
  const empezado = rutina.dias.find((d) => sessions.some((s) => s.routineDayId === d.id));
  const dia = rutina.dias.find((d) => d.id === diaElegido) ?? empezado ?? rutina.dias[0];
  const sesion = sessions.find((s) => s.routineDayId === dia.id);
  const habilitado = fecha >= rutina.fechaInicio && fecha <= rutina.fechaFin;

  function agregarSerie({ setLog, session }) {
    // Si cambió el día mientras se entrenaba, se vuelve a cargar todo.
    if (session.fecha !== fecha) {
      setVersion((v) => v + 1);
      return;
    }
    // Fija el día para que no cambie solo al crearse la sesión.
    setDiaElegido(session.routineDayId);
    setDatos((actual) => {
      const previa = actual.sessions.find((s) => s.id === session.id);
      const setLogs = (previa?.setLogs ?? []).filter((log) => log.id !== setLog.id);
      const nueva = { ...session, setLogs: [...setLogs, setLog] };
      return {
        ...actual,
        sessions: previa
          ? actual.sessions.map((s) => (s.id === session.id ? nueva : s))
          : [...actual.sessions, nueva],
      };
    });
  }

  return (
    <div className="workout">
      <h1>Mi entrenamiento</h1>
      <p>
        Objetivo: {OBJETIVOS[rutina.objetivoTipo]}
        {rutina.imcObjetivo != null && ` · IMC objetivo ${rutina.imcObjetivo}`}
        <br />
        Vigente del {formatearFecha(rutina.fechaInicio)} al {formatearFecha(rutina.fechaFin)}
        {rutina.objetivoDescripcion && (
          <>
            <br />
            {rutina.objetivoDescripcion}
          </>
        )}
      </p>

      {sessions.some((s) => s.asistenciaConfirmada) && (
        <p className="attendance" role="status">
          ✓ Asistencia de hoy ({formatearFecha(fecha)}) confirmada
        </p>
      )}
      {!habilitado && (
        <p className="card hint">
          {fecha < rutina.fechaInicio
            ? `Tu rutina empieza el ${formatearFecha(rutina.fechaInicio)}. Podés verla, pero todavía no registrar series.`
            : "Tu rutina venció. Pedile una nueva a tu entrenador."}
        </p>
      )}

      <div className="day-tabs">
        {rutina.dias.map((d) => (
          <button
            key={d.id}
            type="button"
            className={d.id === dia.id ? undefined : "secondary"}
            aria-pressed={d.id === dia.id}
            onClick={() => setDiaElegido(d.id)}
          >
            <strong>Día {d.diaNumero}</strong>
            <small>{d.gruposMusculares.map((g) => GRUPOS_MUSCULARES[g]).join(", ")}</small>
          </button>
        ))}
      </div>

      {dia.ejercicios.map((item) => (
        <EjercicioSesion
          key={item.id}
          item={item}
          registradas={sesion?.setLogs.filter((log) => log.routineExerciseId === item.id) ?? []}
          habilitado={habilitado}
          onSaved={agregarSerie}
        />
      ))}
    </div>
  );
}
