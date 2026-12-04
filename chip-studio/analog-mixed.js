/**
 * EUNIN-IA - Simulación Analógica/Digital y Compilación a Bytes .HEX
 * Propiedad Intelectual: José Gregorio Hernández Calderón (System Gregory PC)
 */
(function (global) {
  class AnalogMixedEngine {
    constructor() {
      this.vdd = 5.0;
      this.analogVoltageV = 2.5;
      this.pwmDutyPct = 50;
      this.pwmFreqHz = 20000;
    }

    setVdd(volts) {
      this.vdd = Math.max(2.0, Math.min(5.5, Number(volts) || 5.0));
      return this.updateAnalog(this.analogVoltageV);
    }

    updateAnalog(volts) {
      const clampedV = Math.max(0, Math.min(this.vdd, Number(volts) || 0));
      this.analogVoltageV = clampedV;
      const adc10bit = Math.round((clampedV / this.vdd) * 1023);
      const adresh8bit = (adc10bit >> 2) & 0xFF;
      const logicHigh = clampedV >= this.vdd * 0.65 ? 1 : 0;

      return {
        voltageV: Number(clampedV.toFixed(2)),
        adc10bit,
        adresh8bit,
        logicHigh
      };
    }

    estimatePinCurrentMa(isOutputHigh, loadOhms = 470) {
      if (!isOutputHigh) return 0.0;
      const safeLoad = Math.max(200, Number(loadOhms) || 470);
      const rawMa = (this.vdd / safeLoad) * 1000;
      return Number(Math.min(25.0, rawMa).toFixed(2));
    }

    compileAsmToHexBytes(sourceText) {
      const bytes = [];
      const lines = sourceText.split(/\r?\n/);
      lines.forEach((line) => {
        const clean = line.split(";")[0].trim();
        if (!clean || clean.endsWith(":")) return;
        const parts = clean.replace(/,/g, " ").trim().split(/\s+/);
        const mnem = parts[0].toUpperCase();
        const arg = parts[1] ? parseInt(parts[1].replace(/^0X/i, ""), parts[1].toLowerCase().startsWith("0x") ? 16 : 10) || 0 : 0;

        // Codificación simbólica compacta para generar .HEX válido y descargable
        const opcodeMap = {
          NOP: 0x00,
          MOVLW: 0x30,
          MOVWF: 0x00,
          BSF: 0x14,
          BCF: 0x10,
          GOTO: 0x28
        };
        const hi = opcodeMap[mnem] !== undefined ? opcodeMap[mnem] : 0x00;
        const lo = arg & 0xFF;
        bytes.push(hi, lo);
      });

      if (!bytes.length) bytes.push(0x00, 0x00, 0x28, 0x00);
      return bytes;
    }
  }

  global.AnalogMixedEngine = AnalogMixedEngine;
})(typeof window !== "undefined" ? window : globalThis);
