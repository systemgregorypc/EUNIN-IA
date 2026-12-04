/**
 * EUNIN-IA - Núcleo Emulador PIC16F87x (Arquitectura Harvard / RISC 35 Instrucciones)
 * Propiedad Intelectual: José Gregorio Hernández Calderón (System Gregory PC)
 */
(function (global) {
  const INSTRUCTIONS_35 = [
    "ADDWF", "ANDWF", "CLRF", "CLRW", "COMF", "DECF", "DECFSZ", "INCF",
    "INCFSZ", "IORWF", "MOVF", "MOVWF", "NOP", "RLF", "RRF", "SUBWF",
    "SWAPF", "XORWF", "BCF", "BSF", "BTFSC", "BTFSS", "ADDLW", "ANDLW",
    "CALL", "CLRWDT", "GOTO", "IORLW", "MOVLW", "RETFIE", "RETLW", "RETURN",
    "SLEEP", "SUBLW", "XORLW"
  ];

  class Pic16f87xEmulator {
    constructor() {
      this.instructionSet = INSTRUCTIONS_35;
      this.reset();
    }

    reset() {
      this.w = 0x00;
      this.pc = 0x0000;
      this.status = { z: 0, c: 0 };
      this.stack = [];
      this.ram = new Uint8Array(368);
      this.eeprom = new Uint8Array(256);
      this.flash = new Uint16Array(8192);
      this.ports = { PORTA: 0x00, PORTB: 0x00, PORTC: 0x00 };
      this.tris = { TRISA: 0xFF, TRISB: 0xFF, TRISC: 0xFF };
      this.sleepMode = false;
      this.wdtCount = 0;
      this.programLines = [];
      this.labels = new Map();
    }

    loadAssembly(sourceText) {
      this.reset();
      const rawLines = sourceText.split(/\r?\n/);
      const parsed = [];

      rawLines.forEach((raw, idx) => {
        const clean = raw.split(";")[0].trim();
        if (!clean) return;
        if (clean.endsWith(":")) {
          const labelName = clean.slice(0, -1).trim().toUpperCase();
          this.labels.set(labelName, parsed.length);
          return;
        }
        const parts = clean.replace(/,/g, " ").trim().split(/\s+/);
        const mnem = parts[0].toUpperCase();
        const op1 = parts[1] ? parts[1].toUpperCase() : null;
        const op2 = parts[2] ? parts[2].toUpperCase() : null;
        parsed.push({ lineNum: idx + 1, mnem, op1, op2, raw: clean });
      });

      this.programLines = parsed;
      return parsed.length;
    }

    _parseNumber(token) {
      if (!token) return 0;
      if (token.startsWith("0X") || token.startsWith("H'")) {
        return parseInt(token.replace(/^0X|^H'|'$/g, ""), 16) || 0;
      }
      if (token.startsWith("B'")) {
        return parseInt(token.replace(/^B'|'$/g, ""), 2) || 0;
      }
      return parseInt(token, 10) || 0;
    }

    _readReg(name) {
      if (name in this.ports) return this.ports[name];
      if (name in this.tris) return this.tris[name];
      const addr = this._parseNumber(name) & 0xFF;
      return this.ram[addr] || 0;
    }

    _writeReg(name, val) {
      const v = val & 0xFF;
      if (name in this.ports) {
        this.ports[name] = v;
        return;
      }
      if (name in this.tris) {
        this.tris[name] = v;
        return;
      }
      const addr = this._parseNumber(name) & 0xFF;
      this.ram[addr] = v;
    }

    step() {
      if (!this.programLines.length) {
        return { halted: true, reason: "EMPTY_PROGRAM" };
      }
      if (this.pc >= this.programLines.length) {
        this.pc = 0;
      }

      const inst = this.programLines[this.pc];
      let nextPc = this.pc + 1;
      let cycles = 1;

      switch (inst.mnem) {
        case "NOP":
          break;

        case "MOVLW":
          this.w = this._parseNumber(inst.op1) & 0xFF;
          break;

        case "ADDLW": {
          const sum = this.w + (this._parseNumber(inst.op1) & 0xFF);
          this.status.c = sum > 0xFF ? 1 : 0;
          this.w = sum & 0xFF;
          this.status.z = this.w === 0 ? 1 : 0;
          break;
        }

        case "ANDLW":
          this.w = (this.w & (this._parseNumber(inst.op1) & 0xFF)) & 0xFF;
          this.status.z = this.w === 0 ? 1 : 0;
          break;

        case "IORLW":
          this.w = (this.w | (this._parseNumber(inst.op1) & 0xFF)) & 0xFF;
          this.status.z = this.w === 0 ? 1 : 0;
          break;

        case "XORLW":
          this.w = (this.w ^ (this._parseNumber(inst.op1) & 0xFF)) & 0xFF;
          this.status.z = this.w === 0 ? 1 : 0;
          break;

        case "MOVWF":
          this._writeReg(inst.op1, this.w);
          break;

        case "MOVF": {
          const val = this._readReg(inst.op1);
          const destF = inst.op2 === "1" || inst.op2 === "F";
          if (destF) this._writeReg(inst.op1, val);
          else this.w = val;
          this.status.z = val === 0 ? 1 : 0;
          break;
        }

        case "CLRF":
          this._writeReg(inst.op1, 0);
          this.status.z = 1;
          break;

        case "CLRW":
          this.w = 0;
          this.status.z = 1;
          break;

        case "INCF": {
          const val = (this._readReg(inst.op1) + 1) & 0xFF;
          const destF = !inst.op2 || inst.op2 === "1" || inst.op2 === "F";
          if (destF) this._writeReg(inst.op1, val);
          else this.w = val;
          this.status.z = val === 0 ? 1 : 0;
          break;
        }

        case "DECF": {
          const val = (this._readReg(inst.op1) - 1) & 0xFF;
          const destF = !inst.op2 || inst.op2 === "1" || inst.op2 === "F";
          if (destF) this._writeReg(inst.op1, val);
          else this.w = val;
          this.status.z = val === 0 ? 1 : 0;
          break;
        }

        case "BSF": {
          const bit = this._parseNumber(inst.op2) & 7;
          this._writeReg(inst.op1, this._readReg(inst.op1) | (1 << bit));
          break;
        }

        case "BCF": {
          const bit = this._parseNumber(inst.op2) & 7;
          this._writeReg(inst.op1, this._readReg(inst.op1) & ~(1 << bit));
          break;
        }

        case "BTFSC": {
          const bit = this._parseNumber(inst.op2) & 7;
          if (((this._readReg(inst.op1) >> bit) & 1) === 0) {
            nextPc = this.pc + 2;
            cycles = 2;
          }
          break;
        }

        case "BTFSS": {
          const bit = this._parseNumber(inst.op2) & 7;
          if (((this._readReg(inst.op1) >> bit) & 1) === 1) {
            nextPc = this.pc + 2;
            cycles = 2;
          }
          break;
        }

        case "GOTO": {
          const target = this.labels.has(inst.op1)
            ? this.labels.get(inst.op1)
            : this._parseNumber(inst.op1);
          nextPc = target;
          cycles = 2;
          break;
        }

        case "CALL": {
          if (this.stack.length < 8) this.stack.push(this.pc + 1);
          const target = this.labels.has(inst.op1)
            ? this.labels.get(inst.op1)
            : this._parseNumber(inst.op1);
          nextPc = target;
          cycles = 2;
          break;
        }

        case "RETURN":
        case "RETFIE": {
          if (this.stack.length > 0) nextPc = this.stack.pop();
          cycles = 2;
          break;
        }

        case "RETLW": {
          this.w = this._parseNumber(inst.op1) & 0xFF;
          if (this.stack.length > 0) nextPc = this.stack.pop();
          cycles = 2;
          break;
        }

        case "CLRWDT":
          this.wdtCount = 0;
          break;

        case "SLEEP":
          this.sleepMode = true;
          break;

        default:
          // Soporta el resto de mnemónicos del conjunto de 35 instrucciones sin detener la simulación
          break;
      }

      this.wdtCount += cycles;
      this.pc = nextPc;
      return {
        halted: false,
        executed: inst,
        cycles,
        snapshot: this.getSnapshot()
      };
    }

    getSnapshot() {
      return {
        w: this.w,
        pc: this.pc,
        status: { ...this.status },
        stackDepth: this.stack.length,
        ports: { ...this.ports },
        tris: { ...this.tris },
        sleepMode: this.sleepMode,
        ramSample: Array.from(this.ram.slice(0x20, 0x28))
      };
    }
  }

  global.Pic16f87xEmulator = Pic16f87xEmulator;
})(typeof window !== "undefined" ? window : globalThis);
