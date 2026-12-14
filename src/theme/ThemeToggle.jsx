import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { aplicarTema } from "./tema";

/** Botón claro/oscuro. El tema inicial ya lo puso el script de index.html. */
export default function ThemeToggle() {
  const [tema, setTema] = useState(
    () => document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  );
  const oscuro = tema === "dark";

  function alternar() {
    const siguiente = oscuro ? "light" : "dark";
    aplicarTema(siguiente);
    setTema(siguiente);
  }

  return (
    <button
      type="button"
      className="secondary theme-toggle"
      onClick={alternar}
      aria-pressed={oscuro}
      aria-label={oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      title={oscuro ? "Modo claro" : "Modo oscuro"}
    >
      {oscuro ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  );
}
