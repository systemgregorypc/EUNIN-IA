/**
 * ============================================================================
 * ARCHIVO: core/eunin-brain.js
 * PROYECTO: EUNIN-IA (José Gregorio Hernández Calderón - System Gregory PC)
 * DESCRIPCIÓN: Cerebro propio de EUNIN-IA (fórmulas, criterios de diseño,
 *              personalidad bilingüe ES/KO y memoria local de notas).
 * ============================================================================
 */
(function (global) {
  const STORAGE_KEY = "eunin_custom_brain_notes_v1";

  const EUNIN_BRAIN = {
    personalidad: {
      nombre: "EUNIN-IA",
      estiloES: "Núcleo soberano, técnico y práctico orientado a hardware, mecatrónica e IA propia.",
      estiloKO: "하드웨어, 메카트로닉스 및 자체 AI를 지향하는 기술적이고 실용적인 로컬 코어입니다.",
      saludoES: "Núcleo local y cerebro propio listos (100% offline). Puedes consultar fórmulas, diseño, usar 'guardar: <nota>' o comandos del bus.",
      saludoKO: "로컬 코어 및 자체 브레인이 준비되었습니다 (100% 오프라인). 공식, 설계, 'guardar: <메모>' 또는 버스 명령을 입력하세요."
    },

    formulas: [
      {
        claves: ["peso", "neuronal", "wij", "delta", "aprendizaje", "가중치"],
        titulo: "Actualización de peso neuronal (VLSI / Híbrido)",
        expresion: "w_new = w_old + lr * error * entrada",
        nota: "Mantén lr controlado para estabilizar la convergencia en nodos híbridos."
      },
      {
        claves: ["ohm", "resistencia", "corriente", "voltaje", "ley de ohm"],
        titulo: "Ley de Ohm",
        expresion: "V = I * R   |   I = V / R   |   R = V / I",
        nota: "Comprueba siempre límites de corriente en pines del PIC16F87x (~25 mA máx por pin)."
      },
      {
        claves: ["pwm", "ccp1", "rc2", "frecuencia", "timer2", "pic"],
        titulo: "Período PWM en PIC16F87x (CCP1 / Timer2)",
        expresion: "PWM_Period = (PR2 + 1) * 4 * Tosc * TMR2_Prescale",
        nota: "Útil para ajustar frecuencia en RC2_CCP1 sin perder resolución de ciclo útil."
      }
    ],

    diseno: [
      {
        claves: ["3d", "cad", "foc_pcb", "despiece", "mecatronica", "interfaz"],
        titulo: "Criterio de Diseño — Simulación 3D y Mecatrónica",
        idea: "Separar el estado físico/eléctrico (EuninBus) de la vista 3D permite simular piezas como foc_pcb con bajo consumo de recursos."
      },
      {
        claves: ["pic16f87x", "pic16f877a", "chip", "microcontrolador", "puerto"],
        titulo: "Criterio de Diseño — Arquitectura PIC16F87x",
        idea: "Sincronizar registros TRIS/PORT y telemetría de corriente antes de activar etapas de potencia."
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

  function calcularRapido(lower) {
    const matchV = lower.match(/\bv\s*=\s*(\d+(?:\.\d+)?)/);
    const matchR = lower.match(/\br\s*=\s*(\d+(?:\.\d+)?)/);
    if (matchV && matchR) {
      const v = parseFloat(matchV[1]);
      const r = parseFloat(matchR[1]);
      if (r > 0) {
        const i = v / r;
        return `[Cálculo Ohm] V = ${v} V, R = ${r} Ω → I = ${i.toFixed(4)} A (${(i * 1000).toFixed(2)} mA)`;
      }
    }
    return null;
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

      // Guardar nueva nota en la memoria local del navegador
      if (lower.startsWith("guardar:") || lower.startsWith("recordar:")) {
        const nota = text.replace(/^(guardar:|recordar:)/i, "").trim();
        if (!nota) return "Escribe el texto después de 'guardar:' para almacenarlo en tu cerebro propio.";
        saveNote(nota);
        return `[Cerebro Propio] Nota guardada: "${nota}"`;
      }

      // Listar notas guardadas
      if (lower === "notas" || lower === "memoria") {
        const notes = getSavedNotes();
        if (notes.length === 0) return "Aún no tienes notas guardadas. Usa 'guardar: tu idea' para añadir una.";
        return notes.map((n, idx) => `${idx + 1}. ${n.texto}`).join("\n");
      }

      const salidas = [];

      // 1. Cálculos numéricos directos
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

      // 4. Coincidencias en notas guardadas por el usuario
      getSavedNotes()
        .filter((n) => n.texto.toLowerCase().includes(lower))
        .forEach((n) => {
          salidas.push(`[Nota Guardada]\n${n.texto}`);
        });

      // Si no hubo coincidencia en el cerebro propio, devuelve null para que actúe el respaldo neuronal
      if (salidas.length === 0) return null;

      const firma = lang === "ko" ? EUNIN_BRAIN.personalidad.estiloKO : EUNIN_BRAIN.personalidad.estiloES;
      salidas.push(`— ${EUNIN_BRAIN.personalidad.nombre}: ${firma}`);
      return salidas.join("\n\n");
    }
  };
})(window);
