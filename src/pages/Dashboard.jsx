import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardList,
  Dumbbell,
  Scale,
  Users,
} from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { CLASIFICACIONES_IMC } from "../constants/catalogo";
import { formatearFecha } from "../utils/fechas";

function Stat({ title, value, unit, note, icon: Icon }) {
  return (
    <div className="stat">
      <div className="stat-title">
        {title}
        <Icon size={18} aria-hidden="true" />
      </div>
      <p className="stat-value">
        {value} {unit && <small>{unit}</small>}
      </p>
      <p className="stat-note">{note}</p>
    </div>
  );
}

function Accesos({ items }) {
  return (
    <div className="quick-links">
      {items.map(({ to, label, icon: Icon }) => (
        <Link key={to} to={to} className="quick-link">
          <span>
            <Icon size={18} aria-hidden="true" /> {label}
          </span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}

const cargarAdmin = () =>
  Promise.all([api("/users/clientes"), api("/exercises")]).then(([clientes, ejercicios]) => ({
    clientes: clientes.length,
    ejercicios: ejercicios.length,
  }));

const cargarCliente = () =>
  Promise.all([api("/routines/me/active"), api("/workouts/today"), api("/imc/me")]).then(
    ([{ rutina }, hoy, imc]) => ({ rutina, hoy, ultimo: imc.records.at(-1) ?? null }),
  );

export default function Dashboard() {
  const { user } = useAuth();
  const esAdmin = user.rol === "ADMIN";
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    (esAdmin ? cargarAdmin() : cargarCliente())
      .then((data) => current && setDatos(data))
      .catch((e) => current && setError(e.message));
    return () => {
      current = false;
    };
  }, [esAdmin]);

  const nombre = user.nombre.split(" ")[0];

  return (
    <div>
      <h1>{esAdmin ? "El pulso de tu gimnasio" : `Vamos por más, ${nombre}`}</h1>
      <p>{esAdmin ? "Resumen de clientes y catálogo." : "Resumen de tu rutina y tu progreso."}</p>

      {error && <p className="error" role="alert">{error}</p>}
      {!error && !datos && <p>Cargando…</p>}

      {datos && esAdmin && (
        <>
          <div className="stat-grid">
            <Stat title="Clientes" value={datos.clientes} note="Deportistas registrados" icon={Users} />
            <Stat title="Ejercicios" value={datos.ejercicios} note="En el catálogo" icon={Dumbbell} />
          </div>
          <Accesos
            items={[
              { to: "/rutinas", label: "Asignar una rutina", icon: ClipboardList },
              { to: "/asistencias", label: "Ver asistencias", icon: CalendarDays },
              { to: "/ejercicios", label: "Catálogo de ejercicios", icon: Dumbbell },
            ]}
          />
        </>
      )}

      {datos && !esAdmin && (
        <>
          <div className="stat-grid">
            <Stat
              title="Rutina"
              value={datos.rutina ? datos.rutina.dias.length : "—"}
              unit={datos.rutina ? "días de entrenamiento" : ""}
              note={
                datos.rutina
                  ? `Hasta el ${formatearFecha(datos.rutina.fechaFin)}`
                  : "Sin rutina activa"
              }
              icon={ClipboardList}
            />
            <Stat
              title="Hoy"
              value={datos.hoy.sessions.length > 0 ? "En curso" : "Sin empezar"}
              note={formatearFecha(datos.hoy.fecha)}
              icon={Activity}
            />
            <Stat
              title="Peso actual"
              value={datos.ultimo ? datos.ultimo.pesoKg : "—"}
              unit={datos.ultimo ? "kg" : ""}
              note={datos.ultimo ? formatearFecha(datos.ultimo.fechaRegistro) : "Sin mediciones"}
              icon={Scale}
            />
            <Stat
              title="IMC"
              value={datos.ultimo ? datos.ultimo.imcCalculado : "—"}
              note={datos.ultimo ? CLASIFICACIONES_IMC[datos.ultimo.clasificacion] ?? datos.ultimo.clasificacion : "Cargá tu peso"}
              icon={ChartNoAxesCombined}
            />
          </div>
          <Accesos
            items={[
              { to: "/entrenamiento", label: "Ir a entrenar", icon: Activity },
              { to: "/progreso", label: "Ver mi progreso", icon: ChartNoAxesCombined },
            ]}
          />
        </>
      )}
    </div>
  );
}
