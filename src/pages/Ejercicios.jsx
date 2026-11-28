import { useEffect, useState } from "react";
import { api } from "../api/client";
import { GRUPOS_MUSCULARES, TIPOS_EJERCICIO } from "../constants/catalogo";

function Options({ values }) {
  return Object.entries(values).map(([value, label]) => (
    <option key={value} value={value}>{label}</option>
  ));
}

export default function Ejercicios() {
  const [filters, setFilters] = useState({ grupoMuscular: "", tipo: "" });
  const [exercises, setExercises] = useState([]);
  const [version, setVersion] = useState(0);
  const [listError, setListError] = useState("");
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    // Ignora respuestas viejas si el filtro cambia antes de que lleguen.
    let current = true;
    const query = new URLSearchParams(
      Object.entries(filters).filter(([, value]) => value),
    );
    api(`/exercises?${query}`)
      .then((data) => {
        if (!current) return;
        setExercises(data);
        setListError("");
      })
      .catch((e) => current && setListError(e.message));
    return () => {
      current = false;
    };
  }, [filters, version]);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (!data.subgrupoMuscular) delete data.subgrupoMuscular;
    setFormError("");
    setMessage("");
    setSending(true);
    try {
      const created = await api("/exercises", { method: "POST", body: data });
      form.reset();
      setMessage(`Se guardó "${created.nombre}"`);
      setVersion((v) => v + 1);
    } catch (e) {
      setFormError(e.message);
    } finally {
      setSending(false);
    }
  }

  const changeFilter = (event) => {
    const { name, value } = event.target;
    setFilters((previous) => ({ ...previous, [name]: value }));
  };

  return (
    <div>
      <h1>Ejercicios</h1>
      <p>Catálogo maestro de ejercicios.</p>

      <form className="card form form-grid" onSubmit={handleSubmit}>
        <h2>Nuevo ejercicio</h2>
        <label>
          Nombre
          <input name="nombre" maxLength={100} required />
        </label>
        <label>
          Grupo muscular
          <select name="grupoMuscular" required defaultValue="">
            <option value="" disabled>Elegir…</option>
            <Options values={GRUPOS_MUSCULARES} />
          </select>
        </label>
        <label>
          Subgrupo (opcional)
          <input name="subgrupoMuscular" maxLength={100} />
        </label>
        <label>
          Tipo
          <select name="tipo" required>
            <Options values={TIPOS_EJERCICIO} />
          </select>
        </label>
        <label className="full">
          Descripción
          <textarea name="descripcion" rows={3} maxLength={1000} required />
        </label>
        {formError && <p className="error full" role="alert">{formError}</p>}
        {message && <p className="success full" role="status">{message}</p>}
        <button disabled={sending}>{sending ? "Guardando…" : "Guardar ejercicio"}</button>
      </form>

      <div className="card">
        <div className="filters">
          <label>
            Grupo muscular
            <select name="grupoMuscular" value={filters.grupoMuscular} onChange={changeFilter}>
              <option value="">Todos</option>
              <Options values={GRUPOS_MUSCULARES} />
            </select>
          </label>
          <label>
            Tipo
            <select name="tipo" value={filters.tipo} onChange={changeFilter}>
              <option value="">Todos</option>
              <Options values={TIPOS_EJERCICIO} />
            </select>
          </label>
        </div>
        {listError ? (
          <p className="error" role="alert">{listError}</p>
        ) : exercises.length === 0 ? (
          <p>No hay ejercicios para mostrar.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Nombre</th><th>Grupo</th><th>Subgrupo</th><th>Tipo</th><th>Descripción</th></tr>
              </thead>
              <tbody>
                {exercises.map((exercise) => (
                  <tr key={exercise.id}>
                    <td>{exercise.nombre}</td>
                    <td>{GRUPOS_MUSCULARES[exercise.grupoMuscular]}</td>
                    <td>{exercise.subgrupoMuscular ?? "—"}</td>
                    <td>{TIPOS_EJERCICIO[exercise.tipo]}</td>
                    <td>{exercise.descripcion}</td>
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
