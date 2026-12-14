import { NavLink, Outlet } from "react-router-dom";
import {
  Activity,
  CalendarCheck,
  ChartNoAxesCombined,
  ClipboardList,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Users,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import ThemeToggle from "../theme/ThemeToggle";

const links = [
  { to: "/", label: "Resumen", icon: LayoutDashboard },
  { to: "/personas", label: "Personas", icon: Users, rol: "ADMIN" },
  { to: "/ejercicios", label: "Ejercicios", icon: Dumbbell, rol: "ADMIN" },
  { to: "/rutinas", label: "Rutinas", icon: ClipboardList, rol: "ADMIN" },
  { to: "/asistencias", label: "Asistencias", icon: CalendarCheck, rol: "ADMIN" },
  { to: "/entrenamiento", label: "Mi entrenamiento", icon: Activity, rol: "CLIENTE" },
  { to: "/progreso", label: "Mi progreso", icon: ChartNoAxesCombined, rol: "CLIENTE" },
];

const iniciales = (nombre) =>
  nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join("");

export default function MainLayout() {
  const { user, logout } = useAuth();
  const visibleLinks = links.filter((link) => !link.rol || link.rol === user.rol);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <Activity size={28} strokeWidth={3} aria-hidden="true" />
          <div>
            Train<span>Track</span>
          </div>
        </div>

        <p className="nav-section">{user.rol === "ADMIN" ? "Gestión" : "Mi espacio"}</p>
        <nav aria-label="Principal">
          {visibleLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>{user.rol === "ADMIN" ? "Panel del entrenador" : "Panel del deportista"}</span>
          <div className="session">
            <ThemeToggle />
            <span className="avatar" aria-hidden="true">{iniciales(user.nombre)}</span>
            <span className="user-name">{user.nombre}</span>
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
