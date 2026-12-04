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
  const MAX_NOTES = 200;

  const EUNIN_BRAIN = {
    personalidad: {
      nombre: "EUNIN-IA",
      estiloES: "Núcleo soberano, técnico y práctico orientado a nodos híbridos, PIC16F87x, CAD 3D y construcción propia.",
      estiloKO: "하이브리드 신경 노드, PIC16F87x, 3D CAD 및 자체 구축을 지향하는 기술적이고 실용적인 로컬 코어입니다.",
      saludoES: "Núcleo local y cerebro propio listos (100% offline). Prueba: 'hibrido', 'foc_pcb', 'pwm', 'x=0.72 alpha=1.2 sigma=0.15', 'v=12 r=470' o 'guardar: <nota>'.",
      saludoKO: "로컬 코어 및 자체 브레인이 준비되었습니다 (100% 오프라인). 'hibrido', 'foc_pcb', 'pwm', 'x=0.72 alpha=1.2 sigma=0.15' 또는 'guardar: <메모>'를 입력해 보세요."
    },

    formulas: [
      {
        claves: ["hibrido", "hybrid", "nodo", "entrada", "pesos", "wij", "neuronal", "alpha", "sigma"],
        tituloES: "Potencial y Modulación del Nodo Híbrido (x, α, σ, θ)",
        tituloKO: "하이브리드 노드 전위 및 변조 (x, α, σ, θ)",
        expresion: "x_base = Σ(w_i * e_i) - θ   |   x_hibrido = α * x_base + σ * η",
        notaES: "α escala la ganancia de integración del nodo y σ controla la amplitud de perturbación/exploración η.",
        notaKO: "α는 노드 적분 이득을 조절하고 σ는 섭동/탐색 폭 η를 제어합니다."
      },
      {
        claves: ["sigmoide", "sigmoid", "activacion", "salida", "umbral", "theta"],
        tituloES: "Activación Sigmoide del Nodo Híbrido (y)",
        tituloKO: "하이브리드 노드 시그모이드 활성화 (y)",
        expresion: "y = 1 / (1 + e^(-x_hibrido))   |   error = objetivo - y",
        notaES: "Convierte el potencial híbrido en una salida continua [0, 1] para evaluar disparo y error.",
        notaKO: "하이브리드 전위를 [0, 1] 범위의 연속 출력으로 변환하여 발화 및 오차를 평가합니다."
      },
      {
        claves: ["aprendizaje", "entrenar", "delta", "dw", "w_new", "gradiente", "lr"],
        tituloES: "Actualización de Pesos en Aprendizaje Híbrido (Δw_ij)",
        tituloKO: "하이브리드 학습 가중치 갱신 (Δw_ij)",
        expresion: "Δw_ij = lr * error * entrada_j   |   w_new = w_old + Δw_ij",
        notaES: "Sincroniza los nuevos pesos w_ij en EuninBus (NEURAL_UPDATE) para actualizar telemetría en vivo.",
        notaKO: "실시간 텔레메트리 갱신을 위해 새 가중치 w_ij를 EuninBus(NEURAL_UPDATE)에 동기화합니다."
      },
      {
        claves: ["foc_pcb", "foc", "pcb", "potencia", "watts", "corriente", "voltaje"],
        tituloES: "Potencia y Carga en Etapa / Circuito foc_pcb",
        tituloKO: "foc_pcb 회로/단 전력 및 부하",
        expresion: "P = V * I   |   I = P / V   |   R_carga = V^2 / P",
        notaES: "Verifica tensión de bus, caída en conmutación y corriente máxima antes de energizar foc_pcb.",
        notaKO: "foc_pcb에 전원을 인가하기 전 버스 전압, 스위칭 강하 및 최대 전류를 확인하세요."
      },
      {
        claves: ["pwm", "ccp1", "rc2", "frecuencia", "timer2", "pic", "ciclo util", "duty"],
        tituloES: "Período PWM y Ciclo Útil en PIC16F87x (RC2_CCP1)",
        tituloKO: "PIC16F87x PWM 주기 및 듀티 사이클 (RC2_CCP1)",
        expresion: "T_pwm = (PR2 + 1) * 4 * Tosc * Prescale   |   Duty = (CCPR1L:CCP1CON<5:4>) * Tosc * Prescale",
        notaES: "Regula la entrega de potencia en RC2_CCP1 ajustando ciclo útil sin sobrecargar la etapa.",
        notaKO: "단을 과부하시키지 않고 듀티 사이클을 조절하여 RC2_CCP1의 전력 전달을 제어합니다."
      },
      {
        claves: ["ohm", "resistencia", "corriente", "voltaje", "ley de ohm", "divisor"],
        tituloES: "Ley de Ohm y Divisor de Tensión",
        tituloKO: "옴의 법칙 및 분압기",
        expresion: "V = I * R   |   I = V / R   |   V_out = V_in * (R2 / (R1 + R2))",
        notaES: "Respeta límites de corriente por pin en PIC16F87x (~25 mA máx) y disipación térmica.",
        notaKO: "PIC16F87x 핀당 전류 한계(최대 약 25 mA)와 열 방출을 준수하세요."
      }
    ],

    diseno: [
      {
        claves: ["3d", "cad", "foc_pcb", "despiece", "pieza", "mecatronica", "interfaz"],
        tituloES: "Criterio de Diseño — CAD 3D, Despiece y foc_pcb",
        tituloKO: "설계 기준 — 3D CAD, 분해도 및 foc_pcb",
        ideaES: "Desacoplar el estado del bus (EuninBus) de la vista 3D permite inspeccionar foc_pcb y alternar despiece con mínimo consumo de RAM/CPU.",
        ideaKO: "버스 상태(EuninBus)를 3D 뷰와 분리하면 최소한의 RAM/CPU로 foc_pcb 점검과 분해도 전환이 가능합니다."
      },
      {
        claves: ["pic16f87x", "pic16f877a", "chip", "microcontrolador", "puerto", "rc2"],
        tituloES: "Criterio de Diseño — Control y Telemetría PIC16F87x",
        tituloKO: "설계 기준 — PIC16F87x 제어 및 텔레메트리",
        ideaES: "Centralizar pines como RC2_CCP1 y su corriente en mA dentro del bus garantiza coherencia entre simulación, chat y guardado .EUNIN.",
        ideaKO: "RC2_CCP1 핀과 mA 전류를 버스에 중앙 집중화하면 시뮬레이션, 채팅, .EUNIN 저장 간 일관성이 유지됩니다."
      },
      {
        claves: ["offline", "local", "arquitectura", "modulo", "memoria", "eunin"],
        tituloES: "Criterio de Diseño — Núcleo 100% Local y Modular",
        tituloKO: "설계 기준 — 100% 로컬 모듈형 코어",
        ideaES: "Separar fórmulas, criterios y memoria en core/eunin-brain.js mantiene EUNIN-IA portable en USB/Git y 100% funcional sin internet.",
        ideaKO: "수식, 기준, 메모리를 core/eunin-brain.js로 분리하면 USB/Git 이식성과 오프라인 동작이 유지됩니다."
      }
    ]
  };

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function hasKeyword(normHaystack, keyword) {
    const k = normalizeText(keyword).trim();
    if (!k) return false;
    const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9_])${escaped}([^a-z0-9_]|$)`, "i").test(normHaystack);
  }

  function getSavedNotes() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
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
    if (notes.length > MAX_NOTES) {
      notes.splice(0, notes.length - MAX_NOTES);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return notes.length;
  }

  function deleteNoteByIndex(index1Based) {
    const notes = getSavedNotes();
    const idx = index1Based - 1;
    if (idx < 0 || idx >= notes.length) return null;
    const [removed] = notes.splice(idx, 1);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return removed;
  }

  function clearNotes() {
    localStorage.removeItem(STORAGE_KEY);
  }

  function calcularRapido(normLower, lang = "es") {
    const isKo = lang === "ko";
    const resultados = [];

    // --- A) Cálculo de Nodo Neuronal Híbrido ---
    const matchX = normLower.match(/\bx\s*=\s*(-?\d+(?:\.\d+)?)/);
    const matchAlpha = normLower.match(/\b(?:alpha|alfa)\s*=\s*(-?\d+(?:\.\d+)?)/);
    const matchSigma = normLower.match(/\b(?:sigma|ruido)\s*=\s*(-?\d+(?:\.\d+)?)/);
    const matchTheta = normLower.match(/\b(?:theta|umbral)\s*=\s*(-?\d+(?:\.\d+)?)/);
    const matchVecE = normLower.match(/\be\s*=\s*([-\d.,]+)/);
    const matchVecW = normLower.match(/\bw\s*=\s*([-\d.,]+)/);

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
        const xCentro = alpha * xBase;
        const xMin = alpha * xBase - sigma;
        const xMax = alpha * xBase + sigma;

        const sig = (val) => 1 / (1 + Math.exp(-val));
        const yCentro = sig(xCentro);
        const yMin = sig(xMin);
        const yMax = sig(xMax);

        resultados.push(
          isKo
            ? `[하이브리드 노드 계산] ${detalleVec}α=${alpha}, σ=${sigma}\n` +
              `• 변조 전위 x_hybrid = ${xCentro.toFixed(4)} (범위: [${xMin.toFixed(4)}, ${xMax.toFixed(4)}])\n` +
              `• 시그모이드 출력 y = ${yCentro.toFixed(4)} (범위: [${yMin.toFixed(4)}, ${yMax.toFixed(4)}])`
            : `[Cálculo Nodo Híbrido] ${detalleVec}α=${alpha}, σ=${sigma}\n` +
              `• Potencial modulado x_híbrido = ${xCentro.toFixed(4)} (rango híbrido: [${xMin.toFixed(4)}, ${xMax.toFixed(4)}])\n` +
              `• Salida sigmoide y = ${yCentro.toFixed(4)} (rango híbrido: [${yMin.toFixed(4)}, ${yMax.toFixed(4)}])`
        );
      }
    }

    // --- B) Cálculo Eléctrico (Ley de Ohm / foc_pcb) ---
    const matchV = normLower.match(/\bv\s*=\s*(\d+(?:\.\d+)?)/);
    const matchR = normLower.match(/\br\s*=\s*(\d+(?:\.\d+)?)/);
    const matchI = normLower.match(/\bi\s*=\s*(\d+(?:\.\d+)?)/);
    const matchP = normLower.match(/\bp\s*=\s*(\d+(?:\.\d+)?)/);

    if (matchV && matchR) {
      const v = parseFloat(matchV[1]);
      const r = parseFloat(matchR[1]);
      if (r > 0) {
        const i = v / r;
        const p = v * i;
        resultados.push(
          isKo
            ? `[옴 / foc_pcb 계산] V=${v}V, R=${r}Ω → I=${i.toFixed(4)}A (${(i * 1000).toFixed(2)}mA), P=${p.toFixed(4)}W`
            : `[Cálculo Ohm / foc_pcb] V=${v}V, R=${r}Ω → I=${i.toFixed(4)}A (${(i * 1000).toFixed(2)}mA), P=${p.toFixed(4)}W`
        );
      }
    }

    if (matchV && matchI && !matchR) {
      const v = parseFloat(matchV[1]);
      const i = parseFloat(matchI[1]);
      const p = v * i;
      resultados.push(
        isKo
          ? `[foc_pcb 전력 계산] V=${v}V, I=${i}A → P=${p.toFixed(4)}W`
          : `[Cálculo Potencia foc_pcb] V=${v}V, I=${i}A → P=${p.toFixed(4)}W`
      );
    }

    if (matchP && matchV && !matchI) {
      const p = parseFloat(matchP[1]);
      const v = parseFloat(matchV[1]);
      if (v > 0) {
        const i = p / v;
        resultados.push(
          isKo
            ? `[foc_pcb 전류 계산] P=${p}W, V=${v}V → I=${i.toFixed(4)}A (${(i * 1000).toFixed(2)}mA)`
            : `[Cálculo Corriente foc_pcb] P=${p}W, V=${v}V → I=${i.toFixed(4)}A (${(i * 1000).toFixed(2)}mA)`
        );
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
      const normLower = normalizeText(text);
      const isKo = lang === "ko";

      if (normLower.startsWith("guardar:") || normLower.startsWith("recordar:")) {
        const nota = text.replace(/^(guardar:|recordar:)/i, "").trim();
        if (!nota) {
          return isKo
            ? "'guardar:' 뒤에 저장할 메모를 입력하세요."
            : "Escribe el texto después de 'guardar:' para almacenarlo en tu cerebro propio.";
        }
        const total = saveNote(nota);
        return isKo
          ? `[자체 브레인] 메모 저장됨 (${total}): "${nota}"`
          : `[Cerebro Propio] Nota guardada (#${total}): "${nota}"`;
      }

      if (normLower === "notas" || normLower === "memoria") {
        const notes = getSavedNotes();
        if (notes.length === 0) {
          return isKo
            ? "저장된 메모가 없습니다. 'guardar: 아이디어'로 추가하세요."
            : "Aún no tienes notas guardadas. Usa 'guardar: tu idea' para añadir una.";
        }
        return notes.map((n, idx) => `${idx + 1}. ${n.texto}`).join("\n");
      }

      const matchBorrar = normLower.match(/^borrar nota\s+(\d+)$/);
      if (matchBorrar) {
        const num = parseInt(matchBorrar[1], 10);
        const removed = deleteNoteByIndex(num);
        if (!removed) {
          return isKo
            ? `메모 #${num}을 찾을 수 없습니다.`
            : `No existe la nota #${num}. Revisa la lista con 'notas'.`;
        }
        return isKo
          ? `[자체 브레인] 메모 #${num} 삭제됨: "${removed.texto}"`
          : `[Cerebro Propio] Nota #${num} eliminada: "${removed.texto}"`;
      }

      if (normLower === "limpiar notas") {
        clearNotes();
        return isKo
          ? "[자체 브레인] 저장된 메모가 모두 삭제되었습니다."
          : "[Cerebro Propio] Todas las notas locales han sido eliminadas.";
      }

      const salidas = [];

      // 1. Cálculos directos
      const calc = calcularRapido(normLower, lang);
      if (calc) salidas.push(calc);

      // 2. Fórmulas propias
      EUNIN_BRAIN.formulas
        .filter((f) => f.claves.some((k) => hasKeyword(normLower, k)))
        .forEach((f) => {
          const titulo = isKo ? f.tituloKO : f.tituloES;
          const nota = isKo ? f.notaKO : f.notaES;
          const prefijo = isKo ? "수식" : "Fórmula";
          const prefNota = isKo ? "참고" : "Nota";
          salidas.push(`[${prefijo} · ${titulo}]\n${f.expresion}\n${prefNota}: ${nota}`);
        });

      // 3. Criterios de diseño propios
      EUNIN_BRAIN.diseno
        .filter((d) => d.claves.some((k) => hasKeyword(normLower, k)))
        .forEach((d) => {
          const titulo = isKo ? d.tituloKO : d.tituloES;
          const idea = isKo ? d.ideaKO : d.ideaES;
          const prefijo = isKo ? "설계" : "Diseño";
          salidas.push(`[${prefijo} · ${titulo}]\n${idea}`);
        });

      // 4. Notas guardadas
      getSavedNotes()
        .filter((n) => normalizeText(n.texto).includes(normLower))
        .forEach((n) => {
          salidas.push(isKo ? `[저장된 메모]\n${n.texto}` : `[Nota Guardada]\n${n.texto}`);
        });

      if (salidas.length === 0) return null;

      if (busState && (busState.cad3d?.activePartId || busState.chip?.model)) {
        const part = busState.cad3d?.activePartId || "foc_pcb";
        const chip = busState.chip?.model || "PIC16F877A";
        salidas.push(
          isKo
            ? `[버스 컨텍스트] 활성 부품: ${part} · 칩: ${chip}`
            : `[Contexto Bus] Pieza activa: ${part} · Chip: ${chip}`
        );
      }

      const firma = isKo ? EUNIN_BRAIN.personalidad.estiloKO : EUNIN_BRAIN.personalidad.estiloES;
      salidas.push(`— ${EUNIN_BRAIN.personalidad.nombre}: ${firma}`);
      return salidas.join("\n\n");
    }
  };
})(window);
