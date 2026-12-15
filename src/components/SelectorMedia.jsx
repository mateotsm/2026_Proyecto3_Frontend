import { FORMATOS, MAX_MB } from "../utils/media";

const MODOS = [
  ["ninguno", "Sin multimedia"],
  ["archivo", "Subir archivo"],
  ["enlace", "Pegar enlace"],
];

/** Elección controlada del recurso: nada, un archivo (jpg, png, gif, webp, mp4, webm) o un enlace. */
export default function SelectorMedia({ value, onChange }) {
  const cambiar = (cambios) => onChange({ ...value, ...cambios });

  return (
    <fieldset className="full">
      <legend>Imagen, GIF o video (opcional)</legend>
      <div className="segmented">
        {MODOS.map(([modo, etiqueta]) => (
          <label key={modo}>
            <input
              type="radio"
              checked={value.modo === modo}
              onChange={() => cambiar({ modo })}
            />
            {etiqueta}
          </label>
        ))}
      </div>

      {value.modo === "archivo" && (
        <label className="media-field">
          Archivo (hasta {MAX_MB} MB)
          <input
            type="file"
            accept={FORMATOS}
            onChange={(event) => cambiar({ archivo: event.target.files[0] ?? null })}
          />
        </label>
      )}
      {value.modo === "enlace" && (
        <label className="media-field">
          Enlace https a una imagen, un video o YouTube
          <input
            type="url"
            inputMode="url"
            placeholder="https://www.youtube.com/watch?v=…"
            value={value.enlace}
            onChange={(event) => cambiar({ enlace: event.target.value })}
          />
        </label>
      )}
    </fieldset>
  );
}
