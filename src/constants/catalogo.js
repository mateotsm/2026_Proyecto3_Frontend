// Deben coincidir con los enums del backend (src/common/enums).
export const GRUPOS_MUSCULARES = {
  PECHO: "Pecho",
  ESPALDA: "Espalda",
  HOMBROS: "Hombros",
  BRAZOS: "Brazos",
  PIERNAS: "Piernas",
  ZONA_MEDIA: "Abdominales / Zona media",
};

export const OBJETIVOS = {
  FUERZA: "Fuerza",
  RESISTENCIA: "Resistencia",
};

// El descanso lo calcula el backend; acá solo se muestra.
export const INTENSIDADES = {
  SERIA: { label: "Seria", descanso: 180, series: 4, repeticiones: 4 },
  MODERADA: { label: "Moderada", descanso: 120, series: 4, repeticiones: 8 },
  TRANQUILA: { label: "Tranquila", descanso: 60, series: 3, repeticiones: 10 },
};

export const TIPOS_EJERCICIO = {
  FUERZA: "Fuerza",
  AEROBICO: "Aeróbico",
};

export const TIPOS_FALLO = {
  NINGUNO: "Ninguno",
  FALLO_TECNICO: "Técnico",
  FALLO_MUSCULAR: "Muscular",
};

export const CLASIFICACIONES_IMC = {
  BAJO_PESO: "Bajo peso",
  NORMAL: "Normal",
  SOBREPESO: "Sobrepeso",
  OBESIDAD: "Obesidad",
};
