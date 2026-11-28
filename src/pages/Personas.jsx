import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function Personas() {
  const [clientes, setClientes] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/users/clientes")
      .then(setClientes)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <h1>Personas</h1>
      <p>Clientes registrados.</p>
      <div className="card">
        {error ? (
          <p className="error" role="alert">{error}</p>
        ) : !clientes ? (
          <p>Cargando…</p>
        ) : clientes.length === 0 ? (
          <p>Todavía no hay clientes registrados.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Nombre</th><th>Correo</th><th>Nacimiento</th><th>Estatura</th></tr>
              </thead>
              <tbody>
                {clientes.map((cliente) => (
                  <tr key={cliente.id}>
                    <td>{cliente.nombre}</td>
                    <td>{cliente.email}</td>
                    <td>{cliente.fechaNacimiento?.split("-").reverse().join("/")}</td>
                    <td>{cliente.alturaCm} cm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
