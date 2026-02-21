'use strict';

const assert = require('assert');
const { evaluateAeroDelta, optimizeAero } = require('./optimizer');

const baseInput = {
  bike: {
    massKg: 240,
    powerKw: 150,
    grip: 0.92,
    wheelbaseM: 1.41,
    cogHeightM: 0.57,
    baseCdA: 0.35,
  },
  track: {
    lengthM: 4800,
    straightRatio: 0.44,
    cornerSeverity: 0.72,
  },
  aero: {
    loadN: 200,
    cpPosition: 0.5,
    dragPenalty: 0.00007,
  },
};

const candidate = {
  loadN: 230,
  cpPosition: 0.53,
  dragPenalty: 0.00007,
};

const out = evaluateAeroDelta(baseInput, candidate);
assert.ok(Number.isFinite(out.deltaLapTimeS));
assert.ok(['migliorativa', 'peggiorativa', 'neutra'].includes(out.verdict));

const domain = {
  loadNMin: 100,
  loadNMax: 320,
  cpMin: 0.4,
  cpMax: 0.62,
  loadStepN: 20,
  cpStep: 0.02,
};

const best = optimizeAero(baseInput, domain);
assert.ok(
  best.aero.loadN >= domain.loadNMin && best.aero.loadN <= domain.loadNMax
);
assert.ok(
  best.aero.cpPosition >= domain.cpMin && best.aero.cpPosition <= domain.cpMax
);
assert.ok(Number.isFinite(best.lapTimeS));

console.log('All moto lap optimizer tests passed.');
