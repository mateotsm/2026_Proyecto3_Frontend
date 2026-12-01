/** Valor con el que arranca el formulario: la serie anterior o, si no hay, lo planificado. */
export function valoresIniciales(item, anterior) {
  const texto = (value) => (value == null ? "" : String(value));
  if (anterior) {
    return {
      pesoRealKg: texto(anterior.pesoRealKg),
      repeticionesReales: texto(anterior.repeticionesReales),
      tiempoRealSegundos: texto(anterior.tiempoRealSegundos),
    };
  }
  return {
    pesoRealKg: texto(item.pesoSugeridoKg),
    repeticionesReales: texto(item.repeticiones),
    tiempoRealSegundos: texto(item.tiempoSegundos),
  };
}

export function resumenSerie(log, esFuerza) {
  return [
    esFuerza || log.pesoRealKg > 0 ? `${log.pesoRealKg} kg` : null,
    log.repeticionesReales != null ? `${log.repeticionesReales} rep.` : null,
    log.tiempoRealSegundos != null ? `${log.tiempoRealSegundos} s` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}
