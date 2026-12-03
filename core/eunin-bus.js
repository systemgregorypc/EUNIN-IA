/**
 * EUNIN-IA - Bus Central de Eventos y Estado Compartido (100% Offline)
 * Propiedad Intelectual: José Gregorio Hernández Calderón (System Gregory PC)
 */
(function (global) {
  const CHANNEL_NAME = "eunin_ia_bus_v1";

  class EuninBus {
    constructor() {
      this.channel = ("BroadcastChannel" in global)
        ? new BroadcastChannel(CHANNEL_NAME)
        : null;

      this.listeners = new Map();
      this.state = {
        meta: {
          projectName: "EUNIN-IA-Proyecto-Base",
          author: "José Gregorio Hernández Calderón",
          organization: "System Gregory PC",
          lang: "es",
          updatedAt: new Date().toISOString()
        },
        // Estado de hardware / microcontrolador (ej. PIC16F87x)
        chip: {
          model: "PIC16F877A",
          clockMhz: 4,
          vdd: 5.0,
          pc: 0,
          workingPartId: "foc_pcb",
          pins: {
            RA0_AN0: { mode: "ANALOG", valueV: 2.5, adc10bit: 512, currentMa: 0.0 },
            RB0_INT: { mode: "DIGITAL_IN", state: 0, currentMa: 0.0 },
            RC2_CCP1: { mode: "PWM_OUT", dutyPct: 50, freqHz: 20000, state: 1, currentMa: 12.4 }
          },
          memory: {
            flashWords: 8192,
            ramBytes: 368,
            eepromBytes: 256
          }
        },
        // Estado CAD 3D / Mecánica / Electrónica
        cad3d: {
          systemKey: "mechatronics",
          explodePct: 0,
          activePartId: "foc_pcb",
          openWorkingPart: false
        },
        // Estado Red Neuronal / ASIC / VLSI
        neural: {
          sigma: 0.15,
          alpha: 1.0,
          theta: 0.0,
          weights: [0.65, -0.42, 0.88],
          lastDeltaW: 0.0,
          vlsiMode: "ASIC_LUT_8BIT"
        }
      };

      if (this.channel) {
        this.channel.onmessage = (event) => {
          const msg = event.data;
          if (!msg || !msg.type) return;
          if (msg.type === "STATE_SYNC" && msg.payload) {
            this.state = deepMerge(this.state, msg.payload);
          }
          this._emitLocal(msg.type, msg.payload, true);
        };
      }

      // Respaldo local en memoria de pestaña/ventana si se abre un segundo archivo
      global.addEventListener("storage", (e) => {
        if (e.key === "eunin_ia_last_snapshot" && e.newValue) {
          try {
            const snap = JSON.parse(e.newValue);
            this.state = deepMerge(this.state, snap);
            this._emitLocal("STATE_SYNC", this.state, true);
          } catch (_) {}
        }
      });
    }

    on(eventType, callback) {
      if (!this.listeners.has(eventType)) {
        this.listeners.set(eventType, new Set());
      }
      this.listeners.get(eventType).add(callback);
      return () => this.off(eventType, callback);
    }

    off(eventType, callback) {
      if (this.listeners.has(eventType)) {
        this.listeners.get(eventType).delete(callback);
      }
    }

    publish(eventType, payload = {}) {
      this.state.meta.updatedAt = new Date().toISOString();
      if (eventType === "STATE_UPDATE") {
        this.state = deepMerge(this.state, payload);
      } else if (eventType === "CHIP_PIN_UPDATE" && payload.pin) {
        this.state.chip.pins[payload.pin] = {
          ...(this.state.chip.pins[payload.pin] || {}),
          ...payload.data
        };
        if (payload.workingPartId) {
          this.state.chip.workingPartId = payload.workingPartId;
          this.state.cad3d.activePartId = payload.workingPartId;
        }
      } else if (eventType === "CAD_PART_UPDATE") {
        this.state.cad3d = deepMerge(this.state.cad3d, payload);
      } else if (eventType === "NEURAL_UPDATE") {
        this.state.neural = deepMerge(this.state.neural, payload);
      }

      try {
        localStorage.setItem("eunin_ia_last_snapshot", JSON.stringify(this.state));
      } catch (_) {}

      if (this.channel) {
        this.channel.postMessage({ type: eventType, payload });
      }
      this._emitLocal(eventType, payload, false);
    }

    setLanguage(lang) {
      const normalized = lang === "ko" ? "ko" : "es";
      this.state.meta.lang = normalized;
      this.publish("LANG_CHANGED", { lang: normalized });
    }

    getState() {
      return this.state;
    }

    _emitLocal(eventType, payload, fromRemote) {
      const set = this.listeners.get(eventType);
      if (!set) return;
      set.forEach((cb) => {
        try {
          cb(payload, this.state, fromRemote);
        } catch (err) {
          console.error("[EUNIN-Bus error]", err);
        }
      });
    }
  }

  function deepMerge(target, source) {
    if (!source || typeof source !== "object") return target;
    const output = Array.isArray(target) ? [...target] : { ...target };
    Object.keys(source).forEach((key) => {
      const sVal = source[key];
      const tVal = output[key];
      if (sVal && typeof sVal === "object" && !Array.isArray(sVal)) {
        output[key] = deepMerge(tVal || {}, sVal);
      } else {
        output[key] = sVal;
      }
    });
    return output;
  }

  global.EuninBus = new EuninBus();
})(typeof window !== "undefined" ? window : globalThis);
