/**
 * ============================================================================
 * ARCHIVO: core/eunin-brain.js
 * PROYECTO: EUNIN-IA (José Gregorio Hernández Calderón - System Gregory PC)
 * DESCRIPCIÓN: Cerebro propio de EUNIN-IA con fórmulas de nodos neuronales
 *              híbridos (α, σ, θ), parámetros de foc_pcb / PIC16F87x,
 *              criterios de diseño, personalidad bilingüe (ES/KO) y memoria.
 * ============================================================================
 */
(function (global) {
  const STORAGE_KEY = "eunin_custom_brain_notes_v1";

  const EUNIN_BRAIN = {
    // ------------------------------------------------------------------------
    // 1. PERSONALIDAD Y VOZ DE EUNIN-IA
    // ------------------------------------------------------------------------
    personalidad: {
      nombre: "EUNIN-IA",
      estiloES: "Núcleo soberano, técnico y práctico orientado a nodos híbridos, PIC16F87x, CAD 3D y construcción propia.",
      estiloKO: "하이브리드 신경 노드, PIC16F87x, 3D CAD 및 자체 구축을 지향하는 기술적이고 실용적인 로컬 코어입니다.",
      saludoES: "Núcleo local y cerebro propio listos (100% offline). Prueba: 'hibrido', 'foc_pcb', 'pwm', 'x=0.72 alpha=1.2 sigma=0.15', 'v=12 r=470' o 'guardar: <nota>'.",
      saludoKO: "로컬 코어 및 자체 브레인이 준비되었습니다 (100% 오프라인). 'hibrido', 'foc_pcb', 'pwm', 'x=0.72 alpha=1.2 sigma=0.15' 또는 'guardar: <메모>'를 입력해 보세요."
    },

    // ------------------------------------------------------------------------
    // 2. FÓRMULAS PROPIAS (NODOS NEURONALES HÍBRIDOS, FOC_PCB, PIC Y LEY DE OHM)
    // ------------------------------------------------------------------------
    formulas: [
      {
        claves: ["hibrido", "hybrid", "nodo", "entrada", "pesos", "wij", "neuronal", "alpha", "sigma"],
        titulo: "Potencial y Modulación del Nodo Híbrido (x, α, σ, θ)",
        expresion: "x_base = Σ(w_i * e_i) - θ   |   x_hibrido = α * x_base + σ * η",
        nota: "α escala la ganancia de integración del nodo y σ controla la amplitud de perturbación/exploración η."
      },
      {
        claves: ["sigmoide", "sigmoid", "activacion", "salida", "umbral", "theta"],
        titulo: "Activación Sigmoide del Nodo Híbrido (y)",
        expresion: "y = 1 / (1 + e^(-x_hibrido))   |   error = objetivo - y",
        nota: "Convierte el potencial híbrido en una salida continua [0, 1] para evaluar disparo y error."
      },
      {
        claves: ["aprendizaje", "entrenar", "delta", "dw", "w_new", "gradiente", "lr"],
        titulo: "Actualización de Pesos en Aprendizaje Híbrido (Δw_ij)",
        expresion: "Δw_ij = lr * error * entrada_j   |   w_new = w_old + Δw_ij",
        nota: "Sincroniza los nuevos pesos w_ij en EuninBus (NEURAL_UPDATE) para actualizar telemetría en vivo."
      },
      {
        claves: ["foc_pcb", "foc", "pcb", "potencia", "watts", "corriente", "voltaje"],
        titulo: "Potencia y Carga en Etapa / Circuito foc_pcb",
        expresion: "P = V * I   |   I = P / V   |   R_carga = V^2 / P",
        nota: "Verifica tensión de bus, caída en conmutación y corriente máxima antes de energizar foc_pcb."
      },
      {
        claves: ["pwm", "ccp1", "rc2", "frecuencia", "timer2", "pic", "ciclo util", "duty"],
        titulo: "Período PWM y Ciclo Útil en PIC16F87x (RC2_CCP1)",
        expresion: "T_pwm = (PR2 + 1) * 4 * Tosc * Prescale   |   Duty = (CCPR1L:CCP1CON<5:4>) * Tosc * Prescale",
        nota: "Regula la entrega de potencia en RC2_CCP1 ajustando ciclo útil sin sobrecargar la etapa."
      },
      {
        claves: ["ohm", "resistencia", "corriente", "voltaje", "ley de ohm", "divisor"],
        titulo: "Ley de Ohm y Divisor de Tensión",
        expresion: "V = I * R   |   I = V / R   |   V_out = V_in * (R2 / (R1 + R2))",
        nota: "Respeta límites de corriente por pin en PIC16F87x (~25 mA máx) y disipación térmica."
      }
    ],

    // ------------------------------------------------------------------------
    // 3. IDEAS Y CRITERIOS DE DISEÑO PROPIOS
    // ------------------------------------------------------------------------
    diseno: [
      {
        claves: ["3d", "cad", "foc_pcb", "despiece", "pieza", "mecatronica", "interfaz"],
        titulo: "Criterio de Diseño — CAD 3D, Despiece y foc_pcb",
        idea: "Desacoplar el estado del bus (EuninBus) de la vista 3D permite inspeccionar foc_pcb y alternar despiece con mínimo consumo de RAM/CPU."
      },
      {
        claves: ["pic16f87x", "pic16f877a", "chip", "microcontrolador", "puerto", "rc2"],
        titulo: "Criterio de Diseño — Control y Telemetría PIC16F87x",
        idea: "Centralizar pines como RC2_CCP1 y su corriente en mA dentro del bus garantiza coherencia entre simulación, chat y guardado .EUNIN."
      },
      {
        claves: ["offline", "local", "arquitectura", "modulo", "memoria", "eunin"],
        titulo: "Criterio de Diseño — Núcleo 100% Local y Modular",
        idea: "Separar fórmulas, criterios y memoria en core/eunin-brain.js mantiene EUNIN-IA portable en USB/Git y 100% funcional sin internet."
      }
    ]
  };

  function getSavedNotes() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch (_) {
      return [];
    }
  }

  function saveNote(text) {
    const notes = getSavedNotes();
    notes.push({
      fecha: new Date().toISOString(),
      texto: text
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }

  /**
   * Evalúa cálculos numéricos directos para:
   * 1) Nodo neuronal híbrido: x, alpha (α), sigma (σ), theta (θ), vectores e=... y w=...
   * 2) Electrónica / foc_pcb: V, R, I, P
   */
  function calcularRapido(lower) {
    const resultados = [];

    // --- A) Cálculo de Nodo Neuronal Híbrido ---
    const matchX = lower.match(/\bx\s*=\s*(-?\d+(?:\.\d+)?)/);
    const matchAlpha = lower.match(/\b(?:alpha|alfa)\s*=\s*(-?\d+(?:\.\d+)?)/);
    const matchSigma = lower.match(/\b(?:sigma|ruido)\s*=\s*(-?\d+(?:\.\d+)?)/);
    const matchTheta = lower.match(/\b(?:theta|umbral)\s*=\s*(-?\d+(?:\.\d+)?)/);
    const matchVecE = lower.match(/\be\s*=\s*([-\d.,]+)/);
    const matchVecW = lower.match(/\bw\s*=\s*([-\d.,]+)/);

    if (matchX || matchAlpha || matchSigma || (matchVecE && matchVecW)) {
      const alpha = matchAlpha ? parseFloat(matchAlpha[1]) : 1.2;
      const sigma = matchSigma ? parseFloat(matchSigma[1]) : 0.15;
      const theta = matchTheta ? parseFloat(matchTheta[1]) : 0.15;

      let xBase = matchX ? parseFloat(matchX[1]) : null;
      let detalleVec = "";

      if (xBase === null && matchVecE && matchVecW) {
        const eArr = matchVecE[1].split(",").map(Number).filter((n) => !Number.isNaN(n));
        const wArr = matchVecW[1].split(",").map(Number).filter((n) => !Number.isNaN(n));
        const len = Math.min(eArr.length, wArr.length);
        if (len > 0) {
          let suma = 0;
          for (let idx = 0; idx < len; idx++) suma += eArr[idx] * wArr[idx];
          xBase = suma - theta;
          detalleVec = `Σ(w·e)-θ = ${xBase.toFixed(4)} | `;
        }
      }

      if (xBase !== null && !Number.isNaN(xBase)) {
        // Evaluación determinista (centro η=0) y banda híbrida (±σ)
        const xCentro = alpha * xBase;
        const xMin = alpha * xBase - sigma;
        const xMax = alpha * xBase + sigma;

        const sig = (val) => 1 / (1 + Math.exp(-val));
        const yCentro = sig(xCentro);
        const yMin = sig(xMin);
        const yMax = sig(xMax);

        resultados.push(
          `[Cálculo Nodo Híbrido] ${detalleVec}α=${alpha}, σ=${sigma}\n` +
          `• Potencial modulado x_híbrido = ${xCentro.toFixed(4)} (rango híbrido: [${xMin.toFixed(4)}, ${xMax.toFixed(4)}])\n` +
          `• Salida sigmoide y = ${yCentro.toFixed(4)} (rango híbrido: [${yMin.toFixed(4)}, ${yMax.toFixed(4)}])`
        );
      }
    }

    // --- B) Cálculo Eléctrico (Ley de Ohm / foc_pcb) ---
    const matchV = lower.match(/\bv\s*=\s*(\d+(?:\.\d+)?)/);
    const matchR = lower.match(/\br\s*=\s*(\d+(?:\.\d+)?)/);
    const matchI = lower.match(/\bi\s*=\s*(\d+(?:\.\d+)?)/);
    const matchP = lower.match(/\bp\s*=\s*(\d+(?:\.\d+)?)/);

    if (matchV && matchR) {
      const v = parseFloat(matchV[1]);
      const r = parseFloat(matchR[1]);
      if (r > 0) {
        const i = v / r;
        const p = v * i;
        resultados.push(
          `[Cálculo Ohm / foc_pcb] V=${v}V, R=${r}Ω → I=${i.toFixed(4)}A (${(i * 1000).toFixed(2)}mA), P=${p.toFixed(4)}W`
        );
      }
    }

    if (matchV && matchI && !matchR) {
      const v = parseFloat(matchV[1]);
      const i = parseFloat(matchI[1]);
      const p = v * i;
      resultados.push(`[Cálculo Potencia foc_pcb] V=${v}V, I=${i}A → P=${p.toFixed(4)}W`);
    }

    if (matchP && matchV && !matchI) {
      const p = parseFloat(matchP[1]);
      const v = parseFloat(matchV[1]);
      if (v > 0) {
        const i = p / v;
        resultados.push(`[Cálculo Corriente foc_pcb] P=${p}W, V=${v}V → I=${i.toFixed(4)}A (${(i * 1000).toFixed(2)}mA)`);
      }
    }

    return resultados.length > 0 ? resultados.join("\n\n") : null;
  }

  global.EuninBrain = {
    data: EUNIN_BRAIN,

    getGreeting(lang = "es") {
      return lang === "ko" ? EUNIN_BRAIN.personalidad.saludoKO : EUNIN_BRAIN.personalidad.saludoES;
    },

    getStats() {
      return {
        formulas: EUNIN_BRAIN.formulas.length,
        diseno: EUNIN_BRAIN.diseno.length,
        notas: getSavedNotes().length
      };
    },

    async query(rawText, busState = {}, lang = "es") {
      const text = (rawText || "").trim();
      const lower = text.toLowerCase();

      if (lower.startsWith("guardar:") || lower.startsWith("recordar:")) {
        const nota = text.replace(/^(guardar:|recordar:)/i, "").trim();
        if (!nota) return "Escribe el texto después de 'guardar:' para almacenarlo en tu cerebro propio.";
        saveNote(nota);
        return `[Cerebro Propio] Nota guardada: "${nota}"`;
      }

      if (lower === "notas" || lower === "memoria") {
        const notes = getSavedNotes();
        if (notes.length === 0) return "Aún no tienes notas guardadas. Usa 'guardar: tu idea' para añadir una.";
        return notes.map((n, idx) => `${idx + 1}. ${n.texto}`).join("\n");
      }

      const salidas = [];

      // 1. Cálculos directos (nodo híbrido o eléctrica foc_pcb)
      const calc = calcularRapido(lower);
      if (calc) salidas.push(calc);

      // 2. Fórmulas propias
      EUNIN_BRAIN.formulas
        .filter((f) => f.claves.some((k) => lower.includes(k)))
        .forEach((f) => {
          salidas.push(`[Fórmula · ${f.titulo}]\n${f.expresion}\nNota: ${f.nota}`);
        });

      // 3. Criterios de diseño propios
      EUNIN_BRAIN.diseno
        .filter((d) => d.claves.some((k) => lower.includes(k)))
        .forEach((d) => {
          salidas.push(`[Diseño · ${d.titulo}]\n${d.idea}`);
        });

      // 4. Notas guardadas
      getSavedNotes()
        .filter((n) => n.texto.toLowerCase().includes(lower))
        .forEach((n) => {
          salidas.push(`[Nota Guardada]\n${n.texto}`);
        });

      if (salidas.length === 0) return null;

      if (busState && (busState.cad3d?.activePartId || busState.chip?.model)) {
        const part = busState.cad3d?.activePartId || "foc_pcb";
        const chip = busState.chip?.model || "PIC16F877A";
        salidas.push(`[Contexto Bus] Pieza activa: ${part} · Chip: ${chip}`);
      }

      const firma = lang === "ko" ? EUNIN_BRAIN.personalidad.estiloKO : EUNIN_BRAIN.personalidad.estiloES;
      salidas.push(`— ${EUNIN_BRAIN.personalidad.nombre}: ${firma}`);
      return salidas.join("\n\n");
    }
  };
})(window);   
