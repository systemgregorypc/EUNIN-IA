# EUNIN-IA · Inteligencia Artificial / 인공 드 코어 라 쉬르 (100% Offline)

**EUNIN-IA** es un ecosistema técnico, educativo y experimental **100 % offline**, bilingüe (**Español / 한국어 · Hangul**), diseñado para funcionar de forma portable en PC y memoria USB sin depender de conexión a internet ni servidores externos. Integra emulación del microcontrolador **PIC16F87x**, motor neuronal con aprendizaje sináptico, síntesis hacia **ASIC / VLSI**, estudio **CAD 3D** de mecánica, electrónica y mecatrónica, chat local sincronizado vía bus y puente de programación USB.

---

## Registro de Identidad y Propiedad Intelectual

* **Autor y Creador:** José Gregorio Hernández Calderón (**System Gregory PC**)
* **Denominación:** EUNIN-IA · Inteligencia / 인공 드 코어 라 쉬르
* **Partida de Nacimiento / Registro:** `N# 0012`
* **Aviso de Propiedad Intelectual:** Propiedad Intelectual de **José Gregorio Hernández Calderón (System Gregory PC)**. Todos los derechos reservados. Prohibida su reproducción, copia, distribución, modificación o uso comercial sin autorización expresa de su autor.

---

---

### Aviso breve de propiedad intelectual para pie de página o comentarios

> **Propiedad Intelectual:** José Gregorio Hernández Calderón (**System Gregory PC**) · **EUNIN-IA · Inteligencia / 인공 드 코어 라 쉬르** · **Partida de Nacimiento N# 0012**. Prohibida su reproducción, distribución o modificación sin autorización previa del autor.

2020-2026





Módulos PrincipalesPortal Central (index.html): Abre las ventanas operativas, carga patrones desde neural-vlsi/microdatos.json, evalúa y entrena nodos neuronales, sintetiza estructuras ASIC/VLSI y gestiona archivos .eunin y .hex.Núcleo y Cerebro Propio (core/):eunin-brain.js: Almacena la personalidad de EUNIN-IA, fórmulas de nodos híbridos ($\alpha, \sigma, \theta$), parámetros de potencia para foc_pcb, PWM en PIC16F87x y memoria local de notas.eunin-bus.js: Coordina el estado en tiempo real entre ventanas abiertas mediante EuninBus.storage-usb.js: Maneja el guardado y carga en PC o unidad USB mediante EuninStorageUSB.i18n-es-ko.js: Provee soporte técnico bilingüe Español / Coreano.Chip Studio (chip-studio/): Emula la arquitectura Harvard/RISC de 35 instrucciones del PIC16F87x, simula señales analógicas y digitales (RA0/AN0, RC2/CCP1, Vdd 2.0V–5.5V, límite de 25 mA por pin) y exporta archivos Intel .HEX.Motor Neuronal y ASIC/VLSI (neural-vlsi/): Calcula la función de entrada, el desplazamiento $x = g_{\text{ini}} - \Theta_i$, la activación con parámetro $a > 0$, la actualización sináptica $\Delta w_{ij} = \sigma \cdot out_j \cdot (aq_i - out_i)$ y genera celdas lógicas y tablas LUT para hardware.CAD 3D Studio (cad-3d-studio/): Permite inspeccionar conjuntos de mecatrónica, electrónica GaN/SiC y mecánica, ajustar el despiece explosionado, consultar planos técnicos 2D y activar «Abrir pieza trabajando» en respuesta a pulsos del bus o del usuario.Chat IA (chat.html): Interfaz conversacional local vinculada al EuninBus, al cerebro propio (EuninBrain) y al motor neuronal en español y coreano.Puente USB (bridge-usb/usb_pic_programmer.py): Verifica el checksum de archivos Intel .HEX y permite simular o enviar registros por puerto serie/USB hacia un programador ICSP.Comandos del Chat (chat.html)1. Control del Bus, CAD 3D y Red Neuronalestado / 상태 — Muestra la pieza 3D activa (foc_pcb) y los pesos actuales $w_{ij}$.entrenar / 학습 — Ejecuta un paso de aprendizaje híbrido ($\Delta w_{ij}$) y actualiza EuninBus.pieza / 부품 — Envía la orden al Estudio CAD 3D para abrir la pieza de trabajo activa.2. Consultas y Cálculos en el Cerebro Propio (core/eunin-brain.js)Fórmulas y criterios: escribe palabras clave como hibrido, sigmoide, aprendizaje, foc_pcb, pwm, rc2, ohm.Cálculo rápido de nodo híbrido:Plaintexte=0.8,0.5,0.7 w=0.65,-0.42,0.88 theta=0.15 alpha=1.2 sigma=0.15
Cálculo eléctrico rápido (foc_pcb / PIC16F87x):Plaintextv=12 r=470
v=12 i=0.5
p=6 v=12
Memoria local en navegador:guardar: <nota o idea> — Guarda una nota nueva en el cerebro local.notas — Muestra las notas guardadas.Uso Local (100% Offline)Descarga o clona el repositorio EUNIN-IA en tu PC o memoria USB.Abre index.html o chat.html en tu navegador (o sirve la carpeta con un servidor local para que fetch("neural-vlsi/microdatos.json") cargue sin restricciones de archivo local).Para validar un archivo .hex desde terminal:Bashpython bridge-usb/usb_pic_programmer.py pic16f87x_eunin.hex --dry-run
Propiedad Intelectual de José Gregorio Hernández Calderón (System Gregory PC) · Partida de Nacimiento N# 0012 · EUNIN-IA (2020-2026) · Prohibida su reproducción sin autorización.
---

### Comando para actualizar solo el `README.md` en Git

```bash
git add README.md
git commit -m "docs(readme): update complete architecture, EuninBrain commands and repository guide"
git push



## Arquitectura del Repositorio


```text
EUNIN-IA/
├── index.html                      # Lanzador principal (Portal EUNIN-IA ES / 한국어)
├── chat.html                       # Chat IA conectado al EUNIN-Bus (en la raíz)
├── README.md                       # Documentación general y aviso de propiedad intelectual
│
├── core/                           # Núcleo de comunicación, USB y bilingüismo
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

git add chat.html core/eunin-brain.js
git commit -m "feat(brain): add hybrid node alpha/sigma calculator and foc_pcb knowledge base"
git push


git add .gitignore chat.html core/eunin-brain.js
git commit -m "chore(git): add .gitignore for EUNIN-IA repository"
git push


Módulos PrincipalesPortal Central (index.html): Abre las ventanas operativas, carga patrones desde neural-vlsi/microdatos.json, evalúa y entrena nodos neuronales, sintetiza estructuras ASIC/VLSI y gestiona archivos .eunin y .hex.Núcleo (core/): Coordina el estado entre ventanas abiertas mediante EuninBus, maneja el guardado en PC o unidad USB mediante EuninStorageUSB y ofrece soporte bilingüe Español / Coreano (i18n-es-ko.js).Chip Studio (chip-studio/): Emula la arquitectura Harvard/RISC de 35 instrucciones del PIC16F87x, simula señales analógicas y digitales (RA0/AN0, RC2/CCP1, Vdd 2.0V–5.5V, límite de 25 mA por pin) y exporta archivos Intel .HEX.Motor Neuronal y ASIC/VLSI (neural-vlsi/): Calcula la función de entrada, el desplazamiento $x = g_{\text{ini}} - \Theta_i$, la activación con parámetro $a > 0$, la actualización sináptica $\Delta w_{ij} = \sigma \cdot out_j \cdot (aq_i - out_i)$ y genera celdas lógicas y tablas LUT para hardware.CAD 3D Studio (cad-3d-studio/): Permite inspeccionar conjuntos de mecatrónica, electrónica GaN/SiC y mecánica, ajustar el despiece explosionado, consultar planos técnicos 2D y activar «Abrir pieza trabajando» en respuesta a pulsos del bus o del usuario.Chat IA (chat.html): Interfaz conversacional local vinculada al EuninBus y al motor neuronal en español y coreano.Puente USB (bridge-usb/usb_pic_programmer.py): Verifica el checksum de archivos Intel .HEX y permite simular o enviar registros por puerto serie/USB hacia un programador ICSP.Uso Local (100% Offline)Descarga o clona el repositorio EUNIN-IA en tu PC o memoria USB.Abre index.html en tu navegador (o sirve la carpeta en un servidor local para que fetch("neural-vlsi/microdatos.json") cargue sin restricciones de archivo local).Para validar un archivo .hex desde terminal:Bashpython bridge-usb/usb_pic_programmer.py pic16f87x_eunin.hex --dry-run
Propiedad Intelectual de José Gregorio Hernández Calderón (System Gregory PC) · Partida de Nacimiento N# 0012 · EUNIN-IA · Prohibida su reproducción sin autorización.
---


