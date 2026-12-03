/**
 * EUNIN-IA - Gestor de Almacenamiento Local (PC y Memoria USB)
 * Propiedad Intelectual: José Gregorio Hernández Calderón (System Gregory PC)
 */
(function (global) {
  class EuninStorageUSB {
    constructor(bus) {
      this.bus = bus;
      this.usbDirHandle = null;
    }

    // Vincular carpeta en PC o unidad USB (File System Access API)
    async connectUSBOrFolder() {
      if (!("showDirectoryPicker" in global)) {
        return {
          ok: false,
          mode: "download",
          message: "Usa el guardado/carga directo por archivo en tu PC o USB."
        };
      }
      try {
        this.usbDirHandle = await global.showDirectoryPicker({ mode: "readwrite" });
        return {
          ok: true,
          mode: "handle",
          folderName: this.usbDirHandle.name
        };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    }

    buildProjectPackage(extraData = {}) {
      const snap = this.bus ? this.bus.getState() : {};
      return {
        format: "EUNIN-IA-PROJECT",
        version: "1.0.0",
        savedAt: new Date().toISOString(),
        intellectualProperty: {
          owner: "José Gregorio Hernández Calderón",
          organization: "System Gregory PC",
          notice: "Propiedad intelectual protegida. Prohibida su reproducción sin autorización."
        },
        state: snap,
        modules: {
          firmwareSource: extraData.firmwareSource || "",
          hexRecords: extraData.hexRecords || [],
          customCadParts: extraData.customCadParts || [],
          neuralMicrodata: extraData.neuralMicrodata || []
        }
      };
    }

    async saveProject(filename = "proyecto_eunin.eunin", extraData = {}) {
      const pkg = this.buildProjectPackage(extraData);
      const jsonText = JSON.stringify(pkg, null, 2);

      if (this.usbDirHandle) {
        const fileHandle = await this.usbDirHandle.getFileHandle(filename, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(jsonText);
        await writable.close();
        return { ok: true, target: this.usbDirHandle.name + "/" + filename };
      }

      this._triggerDownload(filename, jsonText, "application/json");
      return { ok: true, target: "Descarga PC/USB (" + filename + ")" };
    }

    async loadProjectFromFile(file) {
      if (!file) throw new Error("No se seleccionó ningún archivo.");
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed.format !== "EUNIN-IA-PROJECT") {
        throw new Error("Formato de archivo no reconocido como proyecto EUNIN-IA.");
      }
      if (this.bus && parsed.state) {
        this.bus.publish("STATE_UPDATE", parsed.state);
      }
      this.bus && this.bus.publish("PROJECT_LOADED", parsed);
      return parsed;
    }

    // Exportar archivo Intel HEX estándar para grabar chip PIC vía programador USB
    exportIntelHex(filename = "firmware_pic16f87x.hex", bytesArray = [0x28, 0x00]) {
      const lines = [];
      for (let i = 0; i < bytesArray.length; i += 16) {
        const chunk = bytesArray.slice(i, i + 16);
        const len = chunk.length;
        const addrHigh = (i >> 8) & 0xff;
        const addrLow = i & 0xff;
        const recType = 0x00;
        let sum = len + addrHigh + addrLow + recType;
        const hexData = chunk.map((b) => {
          const val = b & 0xff;
          sum += val;
          return val.toString(16).padStart(2, "0").toUpperCase();
        }).join("");
        const checksum = ((-sum) & 0xff).toString(16).padStart(2, "0").toUpperCase();
        lines.push(
          ":" +
          len.toString(16).padStart(2, "0").toUpperCase() +
          addrHigh.toString(16).padStart(2, "0").toUpperCase() +
          addrLow.toString(16).padStart(2, "0").toUpperCase() +
          "00" +
          hexData +
          checksum
        );
      }
      lines.push(":00000001FF");
      const content = lines.join("\n") + "\n";

      if (this.usbDirHandle) {
        this.usbDirHandle.getFileHandle(filename, { create: true }).then(async (fh) => {
          const w = await fh.createWritable();
          await w.write(content);
          await w.close();
        });
      } else {
        this._triggerDownload(filename, content, "text/plain");
      }
      return content;
    }

    _triggerDownload(filename, content, mimeType) {
      const blob = new Blob([content], { type: mimeType + ";charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }

  global.EuninStorageUSB = new EuninStorageUSB(global.EuninBus);
})(typeof window !== "undefined" ? window : globalThis);
