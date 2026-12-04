# EUNIN-IA · Inteligencia Artificial / 인공 드 코어 라 쉬르 (100% Offline)

**EUNIN-IA** es un ecosistema técnico, educativo y experimental **100 % offline**, bilingüe (**Español / 한국어 · Hangul**), diseñado para funcionar de forma portable en PC y memoria USB sin depender de conexión a internet ni servidores externos. Integra emulación del microcontrolador **PIC16F87x**, motor neuronal con aprendizaje sináptico, síntesis hacia **ASIC / VLSI**, estudio **CAD 3D** de mecánica, electrónica y mecatrónica, cerebro propio (`core/eunin-brain.js`), chat local sincronizado vía bus y puente de programación USB.

---

## Registro de Identidad y Propiedad Intelectual

- **Autor y Creador:** José Gregorio Hernández Calderón (**System Gregory PC**)
- **Denominación:** EUNIN-IA · Inteligencia / 인공 드 코어 라 쉬르
- **Partida de Nacimiento / Registro:** `N# 0012`
- **Periodo de Desarrollo:** `2020-2026`
- **Aviso de Propiedad Intelectual:** Propiedad Intelectual de **José Gregorio Hernández Calderón (System Gregory PC)**. Todos los derechos reservados. Prohibida su reproducción, copia, distribución, modificación o uso comercial sin autorización expresa de su autor.

> **Propiedad Intelectual:** José Gregorio Hernández Calderón (**System Gregory PC**) · **EUNIN-IA · Inteligencia / 인공 드 코어 라 쉬르** · **Partida de Nacimiento N# 0012** (`2020-2026`). Prohibida su reproducción, distribución o modificación sin autorización previa del autor.

---

## Arquitectura del Repositorio

```text
EUNIN-IA/
├── index.html                      # Lanzador principal (Portal EUNIN-IA ES / 한국어)
├── chat.html                       # Chat IA conectado al EUNIN-Bus y EuninBrain (en la raíz)
├── README.md                       # Documentación general y aviso de propiedad intelectual
├── .gitignore                      # Exclusión de temporales, respaldos y archivos locales
│
├── core/                           # Núcleo de comunicación, cerebro propio, USB y bilingüismo
│   ├── eunin-brain.js              # Cerebro propio: personalidad, fórmulas híbridas, foc_pcb y memoria
│   ├── eunin-bus.js                # Bus de eventos entre ventanas (BroadcastChannel)
│   ├── storage-usb.js              # Guardar/cargar proyectos .eunin y .hex en PC y USB
│   └── i18n-es-ko.js               # Diccionario técnico Español / Coreano (한국어)
│
├── chip-studio/                    # Programación y emulación de chips PIC16F87x
│   ├── chip-studio.html            # IDE, registros, simulación mixta y exportación .HEX
│   ├── pic16f87x-core.js           # Emulador Harvard/RISC de 35 instrucciones
│   └── analog-mixed.js             # Simulación ADC 10-bit, PWM, 25 mA y compilador .HEX
│
├── neural-vlsi/                    # Motor neuronal y síntesis ASIC / VLSI
│   ├── neural-engine.js            # Entrada, umbral Θi, activación (a > 0) y regla Δwij
│   ├── asic-vlsi-synth.js          # Mapeo a bloques ASIC/VLSI y tablas LUT de 8 bits
│   └── microdatos.json             # Base de microdatos y patrones de entrenamiento
│
├── cad-3d-studio/                  # Estudio 3D de mecánica, electrónica y mecatrónica
│   ├── cad-3d-studio.html          # Visor 3D, despiece, planos 2D y "Abrir pieza trabajando"
│   ├── mechatronics-physics.js     # Cálculos de reductores, torque y disipación térmica
│   └── three.min.js                # (Opcional) Copia local de Three.js para 100% offline
│
└── bridge-usb/                     # Puente físico con el programador USB
    └── usb_pic_programmer.py       # Validador Intel HEX y envío serie/USB por ICSP

