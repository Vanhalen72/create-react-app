'use strict';

/**
 * Modello semplificato per stimare il tempo teorico sul giro.
 * Non sostituisce telemetria/CFD: serve per fare confronto rapido di setup.
 */

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function toDragCoeff(baseCdA, dragPenalty, aeroLoadN) {
  // Più carico -> più drag. dragPenalty è in CdA/N.
  return baseCdA + dragPenalty * aeroLoadN;
}

function computeTopSpeed(powerKw, massKg, cdA, grip) {
  // Stima grezza velocità massima con potenza vs drag, limitata dal grip.
  const rho = 1.225;
  const powerW = powerKw * 1000;
  const vDrag = Math.cbrt((2 * powerW) / (rho * Math.max(cdA, 0.05)));
  const gripLimit = 115 * (0.75 + 0.25 * grip);
  return Math.min(vDrag, gripLimit);
}

function cornerSpeed(
  trackCornerSeverity,
  wheelbaseM,
  cogHeightM,
  grip,
  aeroLoadN,
  massKg,
  cpPosition
) {
  // CpPosition: 0 = tutto anteriore, 1 = tutto posteriore.
  // Penalità per sbilanciamento e geometria sfavorevole.
  const balancePenalty = 1 - Math.abs(cpPosition - 0.52) * 0.28;
  const geometryPenalty =
    1 -
    clamp((cogHeightM / Math.max(wheelbaseM, 0.2) - 0.35) * 0.15, -0.1, 0.25);
  const baseLateralG = 1.15 * grip * balancePenalty * geometryPenalty;

  // Effetto downforce equivalente su tenuta in curva.
  const downforceFactor = 1 + (aeroLoadN / (massKg * 9.81)) * 0.5;
  const lateralG = Math.max(0.6, baseLateralG * downforceFactor);

  const radius = 45 + (1 - trackCornerSeverity) * 95;
  return Math.sqrt(lateralG * 9.81 * radius);
}

function simulateLap(input) {
  const { bike, track, aero } = input;

  const cdA = toDragCoeff(bike.baseCdA, aero.dragPenalty, aero.loadN);
  const vmax = computeTopSpeed(bike.powerKw, bike.massKg, cdA, bike.grip);
  const vCorner = cornerSpeed(
    track.cornerSeverity,
    bike.wheelbaseM,
    bike.cogHeightM,
    bike.grip,
    aero.loadN,
    bike.massKg,
    aero.cpPosition
  );

  // Settori semplificati: rettilinei e curve.
  const straightDistance = track.lengthM * track.straightRatio;
  const cornerDistance = track.lengthM - straightDistance;

  const straightTime = straightDistance / Math.max(vmax, 1);
  const cornerTime = cornerDistance / Math.max(vCorner, 1);

  return {
    lapTimeS: straightTime + cornerTime,
    details: { cdA, vmax, vCorner, straightTime, cornerTime },
  };
}

function evaluateAeroDelta(baseInput, candidateAero) {
  const baseline = simulateLap(baseInput);
  const candidate = simulateLap({ ...baseInput, aero: candidateAero });
  const delta = candidate.lapTimeS - baseline.lapTimeS;

  return {
    baselineLapTimeS: baseline.lapTimeS,
    candidateLapTimeS: candidate.lapTimeS,
    deltaLapTimeS: delta,
    verdict: delta < 0 ? 'migliorativa' : delta > 0 ? 'peggiorativa' : 'neutra',
    baselineDetails: baseline.details,
    candidateDetails: candidate.details,
  };
}

function optimizeAero(baseInput, domain) {
  const {
    loadNMin,
    loadNMax,
    cpMin,
    cpMax,
    loadStepN = 20,
    cpStep = 0.01,
  } = domain;

  let best = null;

  for (let load = loadNMin; load <= loadNMax + 1e-9; load += loadStepN) {
    for (let cp = cpMin; cp <= cpMax + 1e-9; cp += cpStep) {
      const candidate = {
        loadN: Number(load.toFixed(4)),
        cpPosition: Number(cp.toFixed(4)),
        dragPenalty: baseInput.aero.dragPenalty,
      };

      const result = simulateLap({ ...baseInput, aero: candidate });
      if (!best || result.lapTimeS < best.lapTimeS) {
        best = {
          lapTimeS: result.lapTimeS,
          aero: candidate,
          details: result.details,
        };
      }
    }
  }

  return best;
}

module.exports = {
  simulateLap,
  evaluateAeroDelta,
  optimizeAero,
};
