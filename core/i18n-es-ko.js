/**
 * EUNIN-IA - Diccionario Bilingüe Técnico Español / Coreano (한국어)
 * Propiedad Intelectual: José Gregorio Hernández Calderón (System Gregory PC)
 */
(function (global) {
  const EUNIN_I18N = {
    es: {
      appTitle: "EUNIN-IA · Sistema Híbrido 3D, Electrónica, Mecánica y Chips",
      langLabel: "Idioma / 언어",
      open3dStudio: "Abrir Estudio CAD 3D",
      openChipLab: "Abrir Laboratorio de Chips",
      openChat: "Abrir Núcleo IA (chat.html)",
      saveUsbPc: "Guardar en PC / USB (.eunin)",
      loadUsbPc: "Cargar desde PC / USB",
      linkUsbFolder: "Vincular Carpeta / USB",
      exportHex: "Exportar .HEX (USB PIC)",
      explodeView: "Despiece explosionado",
      openWorkingPart: "Abrir pieza trabajando",
      closeWorkingPart: "Cerrar vista activa",
      blueprint2d: "Plano técnico 2D",
      neuralEngine: "Motor neuronal y ASIC/VLSI",
      chipEmulator: "Emulador PIC16F87x (35 instr.)",
      analogDigital: "Simulación analógica y digital",
      terms: {
        ai: "Inteligencia Artificial",
        neuralNet: "Red Neuronal",
        electronics: "Electrónica",
        mechanics: "Mecánica",
        mechatronics: "Mecatrónica",
        microcontroller: "Microcontrolador",
        asic: "Circuito Integrado de Aplicación Específica (ASIC)",
        vlsi: "Integración a Muy Gran Escala (VLSI)"
      },
      ipNotice: "Propiedad Intelectual de José Gregorio Hernández Calderón (System Gregory PC). Prohibida su reproducción sin autorización."
    },
    ko: {
      appTitle: "EUNIN-IA · 3D CAD, 전자·기계·메카트로닉스 및 칩 통합 시스템",
      langLabel: "언어 / Idioma",
      open3dStudio: "3D CAD 스튜디오 열기",
      openChipLab: "칩 프로그래밍·에뮬레이션 창 열기",
      openChat: "EUNIN-IA 대화 코어 (chat.html)",
      saveUsbPc: "PC / USB에 저장 (.eunin)",
      loadUsbPc: "PC / USB에서 불러오기",
      linkUsbFolder: "USB / 폴더 연결",
      exportHex: ".HEX 내보내기 (USB PIC)",
      explodeView: "3D 분해도",
      openWorkingPart: "작동 부품 열기",
      closeWorkingPart: "작동 부품 닫기",
      blueprint2d: "2D 기술 도면",
      neuralEngine: "신경망 및 ASIC/VLSI 엔진",
      chipEmulator: "PIC16F87x 에뮬레이터 (35 명령어)",
      analogDigital: "아날로그 및 디지털 시뮬레이션",
      terms: {
        ai: "인공지능",
        neuralNet: "인공신경망",
        electronics: "전자공학",
        mechanics: "기계공학",
        mechatronics: "메카트로닉스",
        microcontroller: "마이크로컨트롤러",
        asic: "주문형 반도체 (ASIC)",
        vlsi: "초대규모 집적회로 (VLSI)"
      },
      ipNotice: "지식재산권: José Gregorio Hernández Calderón (System Gregory PC). 무단 복제 및 배포 금지."
    }
  };

  function getTexts(lang = "es") {
    return EUNIN_I18N[lang === "ko" ? "ko" : "es"];
  }

  global.EUNIN_I18N = EUNIN_I18N;
  global.getEuninTexts = getTexts;
})(typeof window !== "undefined" ? window : globalThis);
