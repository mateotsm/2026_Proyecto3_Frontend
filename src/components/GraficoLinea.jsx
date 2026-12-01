import { useEffect, useRef, useState } from "react";
import { formatearFecha } from "../utils/fechas";

const ALTO = 180;
const MARGEN = { arriba: 28, derecha: 16, abajo: 24, izquierda: 40 };

const diaMes = (iso) => formatearFecha(iso).slice(0, 5);
const redondear = (n) => Math.round(n * 100) / 100;

/** Rango del eje vertical con marcas en números redondos. */
function escala(valores) {
  const min = Math.min(...valores);
  const max = Math.max(...valores);
  const bruto = (max - min || Math.abs(max) * 0.1 || 1) / 3;
  const base = 10 ** Math.floor(Math.log10(bruto));
  const redondo = base * [1, 2, 5, 10].find((m) => m * base >= bruto);
  // Con datos enteros (repeticiones, segundos) no se marcan decimales.
  const paso = valores.every(Number.isInteger) ? Math.max(redondo, 1) : redondo;
  const desde = Math.floor(min / paso - 0.25) * paso;
  const hasta = Math.ceil(max / paso + 0.25) * paso;
  const marcas = [];
  for (let v = Math.max(desde, 0); v <= hasta + paso / 2; v += paso) marcas.push(redondear(v));
  return { desde: marcas[0], hasta: marcas.at(-1), marcas };
}

/**
 * Evolución de un solo valor en el tiempo. `puntos`: [{ fecha, valor }] en
 * orden cronológico. `meta` dibuja una línea de referencia.
 */
export default function GraficoLinea({ titulo, unidad = "", puntos, meta = null }) {
  const contenedor = useRef(null);
  const [ancho, setAncho] = useState(300);
  const [activo, setActivo] = useState(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setAncho(entry.contentRect.width));
    observer.observe(contenedor.current);
    return () => observer.disconnect();
  }, []);

  const { desde, hasta, marcas } = escala([...puntos.map((p) => p.valor), ...(meta != null ? [meta] : [])]);
  const inicio = Date.parse(puntos[0].fecha);
  const duracion = Date.parse(puntos.at(-1).fecha) - inicio;
  const util = ancho - MARGEN.izquierda - MARGEN.derecha;
  const x = (p) => MARGEN.izquierda + (duracion ? (Date.parse(p.fecha) - inicio) / duracion : 0.5) * util;
  const y = (valor) =>
    MARGEN.arriba + (1 - (valor - desde) / (hasta - desde)) * (ALTO - MARGEN.arriba - MARGEN.abajo);

  const texto = (p) => `${diaMes(p.fecha)}: ${p.valor}${unidad}`;
  const ultimo = puntos.at(-1);
  const elegido = activo != null ? puntos[activo] : null;

  function acercar(event) {
    const posicion = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const distancias = puntos.map((p) => Math.abs(x(p) - posicion));
    setActivo(distancias.indexOf(Math.min(...distancias)));
  }

  function teclado(event) {
    const paso = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!paso) return;
    event.preventDefault();
    setActivo((i) => Math.min(Math.max((i ?? puntos.length - 1) + paso, 0), puntos.length - 1));
  }

  return (
    <figure className="chart">
      <figcaption>{titulo}</figcaption>
      <div className="chart-area" ref={contenedor}>
        <svg
          height={ALTO}
          viewBox={`0 0 ${ancho} ${ALTO}`}
          role="img"
          aria-label={`${titulo}. Último valor, ${texto(ultimo)}`}
          tabIndex={0}
          onPointerMove={acercar}
          onPointerDown={acercar}
          onPointerLeave={(e) => e.pointerType === "mouse" && setActivo(null)}
          onKeyDown={teclado}
          onBlur={() => setActivo(null)}
        >
          {marcas.map((v) => (
            <g key={v}>
              <line className="grid" x1={MARGEN.izquierda} x2={ancho - MARGEN.derecha} y1={y(v)} y2={y(v)} />
              <text x={MARGEN.izquierda - 8} y={y(v) + 4} textAnchor="end">{v}</text>
            </g>
          ))}
          {meta != null && (
            <>
              <line className="goal" x1={MARGEN.izquierda} x2={ancho - MARGEN.derecha} y1={y(meta)} y2={y(meta)} />
              <text
                x={MARGEN.izquierda + 4}
                // Arriba de la línea, salvo que ahí tape al primer dato.
                y={y(meta) + (y(meta) - y(puntos[0].valor) >= 0 && y(meta) - y(puntos[0].valor) < 24 ? 15 : -6)}
              >
                Meta {meta}
              </text>
            </>
          )}
          {elegido && (
            <line className="cursor" x1={x(elegido)} x2={x(elegido)} y1={MARGEN.arriba} y2={ALTO - MARGEN.abajo} />
          )}
          <polyline className="line" points={puntos.map((p) => `${x(p)},${y(p.valor)}`).join(" ")} />
          {puntos.map((p) => (
            <circle key={p.fecha} className="point" cx={x(p)} cy={y(p.valor)} r={p === elegido ? 6 : 4.5} />
          ))}
          {!elegido && (
            <text className="value" x={x(ultimo)} y={y(ultimo.valor) - 10} textAnchor={puntos.length > 1 ? "end" : "middle"}>
              {ultimo.valor}{unidad}
            </text>
          )}
          <text x={x(puntos[0])} y={ALTO - 6} textAnchor={puntos.length > 1 ? "start" : "middle"}>
            {diaMes(puntos[0].fecha)}
          </text>
          {puntos.length > 1 && (
            <text x={x(ultimo)} y={ALTO - 6} textAnchor="end">{diaMes(ultimo.fecha)}</text>
          )}
        </svg>
        {elegido && (
          <div
            className="tooltip"
            role="status"
            style={{ left: Math.min(Math.max(x(elegido), 55), ancho - 55) }}
          >
            {texto(elegido)}
          </div>
        )}
      </div>
      <details>
        <summary>Ver datos</summary>
        <table>
          <thead>
            <tr><th>Fecha</th><th>{titulo}</th></tr>
          </thead>
          <tbody>
            {puntos.map((p) => (
              <tr key={p.fecha}><td>{formatearFecha(p.fecha)}</td><td>{p.valor}{unidad}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
