
import { NavLink, Outlet } from "react-router-dom";
import {
  Dumbbell,
  LayoutDashboard,
  Users,
  ClipboardList,
  Activity,
  CalendarCheck,
  ChartNoAxesCombined,
  LogOut,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/personas", label: "Personas", icon: Users, rol: "ADMIN" },
  { to: "/ejercicios", label: "Ejercicios", icon: Dumbbell, rol: "ADMIN" },
  { to: "/rutinas", label: "Rutinas", icon: ClipboardList, rol: "ADMIN" },
  { to: "/asistencias", label: "Asistencias", icon: CalendarCheck, rol: "ADMIN" },
  { to: "/entrenamiento", label: "Entrenamiento", icon: Activity, rol: "CLIENTE" },
  { to: "/progreso", label: "Progreso", icon: ChartNoAxesCombined, rol: "CLIENTE" },
];

export default function MainLayout() {
  const { user, logout } = useAuth();
  const visibleLinks = links.filter((link) => !link.rol || link.rol === user.rol);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h2>TrainTrack</h2>

        <nav>
          {visibleLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>Gestión de entrenamiento</span>
          <div className="session">
            <span>{user.nombre}</span>
            <button type="button" className="secondary" onClick={logout}>
              <LogOut size={16} aria-hidden="true" /> Salir
            </button>
          </div>
        </header>

        <section className="page-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
