'use strict';

const { evaluateAeroDelta, optimizeAero } = require('./optimizer');

const baseInput = {
  bike: {
    massKg: 242,
    powerKw: 158,
    grip: 0.93,
    wheelbaseM: 1.42,
    cogHeightM: 0.58,
    baseCdA: 0.34,
  },
  track: {
    lengthM: 5100,
    straightRatio: 0.46,
    cornerSeverity: 0.7,
  },
  aero: {
    loadN: 230,
    cpPosition: 0.5,
    dragPenalty: 0.00007,
  },
};

const candidateAero = {
  loadN: 280,
  cpPosition: 0.54,
  dragPenalty: 0.00007,
};

const domain = {
  loadNMin: 120,
  loadNMax: 380,
  cpMin: 0.42,
  cpMax: 0.62,
  loadStepN: 10,
  cpStep: 0.01,
};

const comparison = evaluateAeroDelta(baseInput, candidateAero);
const optimum = optimizeAero(baseInput, domain);

console.log('=== Valutazione configurazione candidate ===');
console.log(comparison);
console.log('\n=== Ricerca optimum nel dominio ===');
console.log(optimum);
