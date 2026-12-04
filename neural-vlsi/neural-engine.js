/**
 * EUNIN-IA - Motor Matemático de Nodo Neuronal y Aprendizaje Sináptico
 * Propiedad Intelectual: José Gregorio Hernández Calderón (System Gregory PC)
 */
(function (global) {
  function toFiniteNumber(val, fallback) {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  class NeuralNodeEngine {
    constructor(config = {}) {
      const cfg = config && typeof config === "object" ? config : {};
      const initialWeights = Array.isArray(cfg.weights) && cfg.weights.length > 0
        ? cfg.weights.map((w) => toFiniteNumber(w, 0.5))
        : [0.65, -0.42, 0.88];

      this.initialWeights = [...initialWeights];
      this.weights = [...initialWeights];
      this.theta = toFiniteNumber(cfg.theta, 0.15); // Umbral Θi
      const rawAlpha = toFiniteNumber(cfg.alpha, 1.0);
      this.alpha = rawAlpha > 0 ? rawAlpha : 1.0;    // Parámetro a > 0
      this.sigma = toFiniteNumber(cfg.sigma, 0.15); // Tasa σ

      this.lastInputProduct = 0;
      this.lastX = 0;
      this.lastOutput = 0;
      this.lastDeltaW = [];
    }

    setWeights(nextWeights = []) {
      if (!Array.isArray(nextWeights) || nextWeights.length === 0) return [...this.weights];
      this.weights = nextWeights.map((w) => toFiniteNumber(w, 0.5));
      return [...this.weights];
    }

    resetWeights() {
      this.weights = [...this.initialWeights];
      this.lastDeltaW = [];
      return [...this.weights];
    }

    // Función de entrada combinada (ponderación aditiva + núcleo multiplicativo)
    computeInput(inputs = [], mode = "hybrid") {
      const list = Array.isArray(inputs) ? inputs : [];
      let weightedSum = 0;
      let productTerm = 1;
      let activeFactors = 0;

      for (let i = 0; i < list.length; i++) {
        const inp = toFiniteNumber(list[i], 0);
        const w = this.weights[i] !== undefined ? toFiniteNumber(this.weights[i], 0.5) : 0.5;
        const term = inp * w;
        weightedSum += term;

        if (Math.abs(term) > 1e-9) {
          productTerm *= term;
          activeFactors += 1;
        }
      }

      if (activeFactors === 0) productTerm = 0;

      const gIni = mode === "product"
        ? productTerm
        : mode === "sum"
          ? weightedSum
          : 0.7 * weightedSum + 0.3 * productTerm;

      this.lastInputProduct = Number(productTerm.toFixed(6));
      this.lastX = Number((gIni - this.theta).toFixed(6)); // x = gini - Θi

      return {
        gIni: Number(gIni.toFixed(6)),
        x: this.lastX,
        productTerm: this.lastInputProduct
      };
    }

    // Función de activación con parámetro a > 0 (sigmoidal paramétrica, tanh o escalón)
    activate(x, curveType = "sigmoid") {
      const valX = toFiniteNumber(x, 0);
      const a = this.alpha > 0 ? this.alpha : 1.0;
      let out = 0;

      if (curveType === "step") {
        out = valX >= 0 ? 1.0 : 0.0;
      } else if (curveType === "tanh") {
        out = Math.tanh(a * valX);
      } else {
        // f(x) = 1 / (1 + exp(-a * x))
        const z = Math.max(-60, Math.min(60, -a * valX));
        out = 1 / (1 + Math.exp(z));
      }

      this.lastOutput = Number(out.toFixed(6));
      return this.lastOutput;
    }

    // Aprendizaje: wij(t+1) = wij(t) + Δwij(t), con Δwij = σ * outj * (aqi - outi)
    learnStep(inputs = [], targetAq = 0, outI = null, mode = "hybrid", curveType = "sigmoid") {
      const list = Array.isArray(inputs) ? inputs : [];
      const { x } = this.computeInput(list, mode);
      const computedOutI = outI !== null && outI !== undefined
        ? toFiniteNumber(outI, this.activate(x, curveType))
        : this.activate(x, curveType);
      const errorTerm = toFiniteNumber(targetAq, 0) - computedOutI;

      const deltas = [];
      for (let j = 0; j < list.length; j++) {
        const outJ = toFiniteNumber(list[j], 0);
        const deltaWij = this.sigma * outJ * errorTerm;
        const currentW = this.weights[j] !== undefined ? toFiniteNumber(this.weights[j], 0.5) : 0.5;
        const nextW = currentW + deltaWij;
        this.weights[j] = Number(nextW.toFixed(6));
        deltas.push(Number(deltaWij.toFixed(6)));
      }

      this.lastDeltaW = deltas;
      return {
        x,
        outI: computedOutI,
        error: Number(errorTerm.toFixed(6)),
        deltaWeights: deltas,
        weights: [...this.weights]
      };
    }
  }

  global.NeuralNodeEngine = NeuralNodeEngine;
})(typeof window !== "undefined" ? window : globalThis);
