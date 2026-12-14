import { useState } from "react";
import { Activity } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import ThemeToggle from "../theme/ThemeToggle";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const { user, login } = useAuth();
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setSending(true);
    try {
      await login(data);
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
        <h1>Iniciar sesión</h1>
        <label>
          Correo
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Contraseña
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={sending}>{sending ? "Ingresando…" : "Ingresar"}</button>
        <p>
          ¿No tenés cuenta? <Link to="/registro">Registrate</Link>
        </p>
      </form>
    </main>
  );
}
