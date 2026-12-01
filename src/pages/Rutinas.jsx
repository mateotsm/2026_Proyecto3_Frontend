import { useEffect, useState } from "react";
import { api } from "../api/client";
import HistorialRutinas from "../components/HistorialRutinas";
import NuevaRutina from "../components/NuevaRutina";

export default function Rutinas() {
  const [clientes, setClientes] = useState([]);
  const [catalogo, setCatalogo] = useState([]);
  const [clienteId, setClienteId] = useState("");
  const [historial, setHistorial] = useState(null);
  const [creando, setCreando] = useState(false);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api("/users/clientes"), api("/exercises")])
      .then(([users, exercises]) => {
        setClientes(users);
        setCatalogo(exercises);
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!clienteId) return;
    // Ignora la respuesta si mientras tanto se eligió otro cliente.
    let current = true;
    api(`/routines?clienteId=${clienteId}`)
      .then((data) => current && setHistorial({ clienteId, rutinas: data }))
      .catch((e) => current && setError(e.message));
    return () => {
      current = false;
    };
  }, [clienteId, version]);

  return (
    <div>
      <h1>Rutinas</h1>
      <p>Creación y planificación de rutinas.</p>

      <div className="card form">
        <label>
          Cliente
          <select
            value={clienteId}
            onChange={(e) => {
              setClienteId(e.target.value);
              setCreando(false);
              setError("");
            }}
          >
            <option value="">Elegir…</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre} ({c.email})</option>
            ))}
          </select>
        </label>
        {clienteId && (
          <button type="button" className={creando ? "secondary" : undefined} onClick={() => setCreando(!creando)}>
            {creando ? "Cancelar" : "Nueva rutina"}
          </button>
        )}
        {error && <p className="error" role="alert">{error}</p>}
      </div>

      {clienteId &&
        (creando ? (
          <NuevaRutina
            key={clienteId}
            clienteId={clienteId}
            catalogo={catalogo}
            onSaved={() => {
              setCreando(false);
              setHistorial(null);
              setVersion((v) => v + 1);
            }}
          />
        ) : historial?.clienteId === clienteId ? (
          <HistorialRutinas rutinas={historial.rutinas} />
        ) : (
          <p>Cargando…</p>
        ))}
    </div>
  );
}
