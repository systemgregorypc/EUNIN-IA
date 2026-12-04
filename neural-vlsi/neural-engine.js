/**
 * EUNIN-IA - Motor Matemático de Nodo Neuronal y Aprendizaje Sináptico
 * Propiedad Intelectual: José Gregorio Hernández Calderón (System Gregory PC)
 */
(function (global) {
  class NeuralNodeEngine {
    constructor(config = {}) {
      this.weights = Array.isArray(config.weights) ? [...config.weights] : [0.65, -0.42, 0.88];
      this.theta = typeof config.theta === "number" ? config.theta : 0.15;     // Umbral Θi
      this.alpha = typeof config.alpha === "number" && config.alpha > 0 ? config.alpha : 1.0; // a > 0
      this.sigma = typeof config.sigma === "number" ? config.sigma : 0.15;     // Tasa σ
      this.lastInputProduct = 0;
      this.lastX = 0;
      this.lastOutput = 0;
      this.lastDeltaW = [];
    }

    // Función de entrada combinada (ponderación aditiva + núcleo multiplicativo)
    computeInput(inputs = [], mode = "hybrid") {
      let weightedSum = 0;
      let productTerm = 1;
      let hasFactors = false;

      for (let i = 0; i < inputs.length; i++) {
        const inp = Number(inputs[i]) || 0;
        const w = this.weights[i] !== undefined ? Number(this.weights[i]) : 0.5;
        const term = inp * w;
        weightedSum += term;
        if (Math.abs(term) > 1e-9) {
          productTerm *= term;
          hasFactors = true;
        }
      }

      if (!hasFactors) productTerm = 0;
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

    // Función de activación con parámetro a > 0 (sigmoidal paramétrica o escalón suave)
    activate(x, curveType = "sigmoid") {
      const a = this.alpha > 0 ? this.alpha : 1.0;
      let out = 0;

      if (curveType === "step") {
        out = x >= 0 ? 1.0 : 0.0;
      } else if (curveType === "tanh") {
        out = Math.tanh(a * x);
      } else {
        // f(x) = 1 / (1 + exp(-a * x))
        out = 1 / (1 + Math.exp(-a * x));
      }

      this.lastOutput = Number(out.toFixed(6));
      return this.lastOutput;
    }

    // Aprendizaje: wij(t+1) = wij(t) + Δwij(t), con Δwij = σ * outj * (aqi - outi)
    learnStep(inputs = [], targetAq = 0, outI = null, mode = "hybrid", curveType = "sigmoid") {
      const { x } = this.computeInput(inputs, mode);
      const computedOutI = outI !== null && outI !== undefined ? Number(outI) : this.activate(x, curveType);
      const errorTerm = Number(targetAq) - computedOutI;

      const deltas = [];
      for (let j = 0; j < inputs.length; j++) {
        const outJ = Number(inputs[j]) || 0;
        const deltaWij = this.sigma * outJ * errorTerm;
        const currentW = this.weights[j] !== undefined ? Number(this.weights[j]) : 0.5;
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
