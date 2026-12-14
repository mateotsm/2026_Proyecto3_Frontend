import { useState } from "react";
import { Activity } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import ThemeToggle from "../theme/ThemeToggle";
import { useAuth } from "../auth/AuthContext";

export default function Registro() {
  const { user, register } = useAuth();
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setSending(true);
    try {
      await register({ ...data, alturaCm: Number(data.alturaCm) });
    } catch (e) {
      setError(e.message);
      setSending(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-theme"><ThemeToggle /></div>
      <form className="card form" onSubmit={handleSubmit}>
        <div className="brand auth-brand">
          <Activity size={28} strokeWidth={3} aria-hidden="true" />
          <div>
            Train<span>Track</span>
          </div>
        </div>
        <h1>Crear cuenta</h1>
        <label>
          Nombre
          <input name="nombre" autoComplete="name" maxLength={100} required />
        </label>
        <label>
          Correo
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Contraseña (mínimo 8 caracteres)
          <input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required />
        </label>
        <label>
          Fecha de nacimiento
          <input name="fechaNacimiento" type="date" autoComplete="bday" required />
        </label>
        <label>
          Estatura (cm)
          <input name="alturaCm" type="number" min={50} max={250} step="0.01" required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={sending}>{sending ? "Creando…" : "Registrarme"}</button>
        <p>
          ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
        </p>
      </form>
    </main>
  );
}
