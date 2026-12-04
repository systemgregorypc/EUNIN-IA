/**
 * ============================================================================
 * ARCHIVO: eunin-brain.js
 * PROYECTO: EUNIN-IA
 * DESCRIPCIÓN: Cerebro propio de EUNIN-IA. Contiene la personalidad base,
 *              fórmulas técnicas, criterios de diseño y el motor processPrompt().
 * ============================================================================
 */

const EUNIN_BRAIN = {
  // --------------------------------------------------------------------------
  // 1. PERSONALIDAD Y VOZ DE EUNIN-IA
  // Define cómo saluda, qué enfoque tiene y cómo responde cuando no halla datos.
  // --------------------------------------------------------------------------
  personalidad: {
    nombre: "EUNIN-IA",
    estilo: "Técnico, práctico, colaborativo y orientado a construir soluciones propias.",
    saludo: "Hola, soy EUNIN-IA. Listo para revisar fórmulas, diseño, nodos neuronales o hardware.",
    sinCoincidencia:
      "Aún no tengo una regla exacta guardada para eso en mi cerebro propio, pero podemos definirla juntos y sumarla."
  },

  // --------------------------------------------------------------------------
  // 2. FÓRMULAS PROPIAS
  // Arreglo de reglas matemáticas, electrónicas o neuronales.
  // Cada objeto usa 'claves' para detectar cuándo el usuario pregunta por ella.
  // --------------------------------------------------------------------------
  formulas: [
    {
      claves: ["peso", "neuronal", "wij", "delta", "aprendizaje"],
      titulo: "Actualización de peso neuronal",
      expresion: "w_new = w_old + lr * error * entrada",
      nota: "Ajusta lr (tasa de aprendizaje) con suavidad para evitar oscilaciones en los nodos."
    },
    {
      claves: ["ohm", "resistencia", "corriente", "voltaje", "ley de ohm"],
      titulo: "Ley de Ohm",
      expresion: "V = I * R   |   I = V / R   |   R = V / I",
      nota: "Verifica siempre voltaje, corriente y disipación antes de energizar un circuito o pin."
    }
  ],

  // --------------------------------------------------------------------------
  // 3. IDEAS Y CRITERIOS DE DISEÑO
  // Reglas de arquitectura para simulación 3D, interfaz y microcontroladores.
  // --------------------------------------------------------------------------
  diseno: [
    {
      claves: ["3d", "cad", "interfaz", "ui", "simulacion", "mecatronica"],
      titulo: "Criterio de diseño — Simulación y UI",
      idea: "Mantener el núcleo ligero, claro y modular, separando la lógica de simulación de la vista."
    },
    {
      claves: ["pic", "pic16f87x", "chip", "microcontrolador", "puerto"],
      titulo: "Criterio de diseño — Microcontroladores PIC16F87x",
      idea: "Documentar estados de pines, temporizaciones y rutas de señal antes de simular o cargar rutinas."
    }
  ]
};

/**
 * Evalúa si el texto incluye valores numéricos para hacer un cálculo rápido.
 * Ejemplo: si el usuario escribe "v=12 r=1000", calcula la corriente I = V / R.
 * @param {string} textoLower - Entrada del usuario en minúsculas.
 * @returns {string|null} Resultado formateado o null si no aplica cálculo.
 */
function calcularSiAplica(textoLower) {
  const matchV = textoLower.match(/\bv\s*=\s*(\d+(?:\.\d+)?)/);
  const matchR = textoLower.match(/\br\s*=\s*(\d+(?:\.\d+)?)/);

  if (matchV && matchR) {
    const v = parseFloat(matchV[1]);
    const r = parseFloat(matchR[1]);
    if (r > 0) {
      const i = v / r;
      return `**Cálculo rápido (Ley de Ohm):** Con V = ${v} V y R = ${r} Ω, la corriente es **I = ${i.toFixed(4)} A** (${(i * 1000).toFixed(2)} mA).`;
    }
  }
  return null;
}

/**
 * Motor principal de procesamiento de consultas de EUNIN-IA.
 * Recorre cálculos directos, fórmulas y criterios de diseño antes de responder.
 * @param {string} rawInput - Mensaje escrito por el usuario en chat.html.
 * @param {object} busState - Estado actual del sistema (nodos, PIC, pieza 3D).
 * @returns {Promise<string>} Respuesta final construida desde el cerebro propio.
 */
async function processPrompt(rawInput, busState = {}) {
  // Limpiar espacios innecesarios; si está vacío, devolver saludo inicial
  const texto = (rawInput || "").trim();
  if (!texto) return EUNIN_BRAIN.personalidad.saludo;

  const lower = texto.toLowerCase();
  const salidas = [];

  // Paso 1: Verificar si el usuario pidió un cálculo numérico directo
  const calculo = calcularSiAplica(lower);
  if (calculo) salidas.push(calculo);

  // Paso 2: Buscar coincidencias dentro de las fórmulas propias
  const formulasMatch = EUNIN_BRAIN.formulas.filter(f =>
    f.claves.some(k => lower.includes(k))
  );
  for (const f of formulasMatch) {
    salidas.push(`**[Fórmula — ${f.titulo}]**\n\`${f.expresion}\`\n${f.nota}`);
  }

  // Paso 3: Buscar coincidencias dentro de las ideas de diseño propias
  const disenoMatch = EUNIN_BRAIN.diseno.filter(d =>
    d.claves.some(k => lower.includes(k))
  );
  for (const d of disenoMatch) {
    salidas.push(`**[Diseño — ${d.titulo}]**\n${d.idea}`);
  }

  // Paso 4: Si no hubo coincidencias, responder con el mensaje base de personalidad
  if (salidas.length === 0) {
    return `${EUNIN_BRAIN.personalidad.sinCoincidencia}\n*(Estado del bus: ${JSON.stringify(busState)})*`;
  }

  // Paso 5: Cerrar la respuesta manteniendo la firma y estilo de EUNIN-IA
  salidas.push(`— *${EUNIN_BRAIN.personalidad.nombre}: ${EUNIN_BRAIN.personalidad.estilo}*`);
  return salidas.join("\n\n");
}
