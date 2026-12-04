/**
 * EUNIN-IA - Motor de Cálculo Mecánico, Térmico y Electrónico (CAD 3D)
 * Propiedad Intelectual: José Gregorio Hernández Calderón (System Gregory PC)
 */
(function (global) {
  class MechatronicsPhysics {
    // Relación de transmisión en tren planetario: i = 1 + (Zr / Zs)
    planetaryRatio(ringTeeth = 72, sunTeeth = 18) {
      const zs = Math.max(1, Number(sunTeeth) || 18);
      const zr = Math.max(0, Number(ringTeeth) || 72);
      return Number((1 + zr / zs).toFixed(2));
    }

    // Torque de salida en Nm a partir de torque motor, relación y eficiencia
    outputTorqueNm(inputTorqueNm = 1.5, ratio = 18, efficiency = 0.92) {
      return Number((inputTorqueNm * ratio * efficiency).toFixed(2));
    }

    // Estimación de temperatura de unión / disipador: Tj = Tamb + (P_loss * Rth)
    junctionTempC(ambientC = 28, powerLossW = 12, rthCw = 0.85) {
      return Number((ambientC + powerLossW * rthCw).toFixed(1));
    }

    // Posición de una pieza según % de despiece y modo "Abrir pieza trabajando"
    computePartTransform(part, explodeFactor, isWorkingOpen, isActivePart) {
      const basePos = part.pos || [0, 0, 0];
      const expVec = part.explode || [0, 0, 0];
      const workShift = isWorkingOpen && !isActivePart ? 1.45 : 0;
      const totalFactor = explodeFactor + workShift;

      return {
        x: basePos[0] + expVec[0] * totalFactor,
        y: basePos[1] + expVec[1] * totalFactor,
        z: basePos[2] + expVec[2] * totalFactor,
        opacity: isWorkingOpen && !isActivePart ? 0.28 : 0.96,
        isHighlighted: Boolean(isWorkingOpen && isActivePart)
      };
    }
  }

  global.MechatronicsPhysics = MechatronicsPhysics;
})(typeof window !== "undefined" ? window : globalThis);
