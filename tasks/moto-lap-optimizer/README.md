# Moto Lap Optimizer (prototipo)

Prototipo per il tuo caso d'uso:

- Inserisci parametri base moto/pista.
- Inserisci una configurazione aerodinamica candidata.
- Il software stima se la candidate è **migliorativa** o **peggiorativa** sul tempo teorico.
- Il software cerca anche i valori ottimali di:
  - `loadN` (carico aerodinamico)
  - `cpPosition` (posizione centro di pressione, normalizzata 0..1)
    rispettando i limiti del dominio che definisci.

## Esecuzione

```bash
node tasks/moto-lap-optimizer/example.js
```

## Modello usato

Modello intenzionalmente semplice (quick trade-off):

- Maggiore carico (`loadN`) migliora la velocità in curva.
- Maggiore carico aumenta il drag tramite `dragPenalty`.
- La posizione del CP (`cpPosition`) influenza stabilità/bilanciamento.
- Geometria (baricentro/passo), grip, forma pista influenzano il risultato.

> Nota: risultato utile per confronto preliminare; per accuratezza reale servono telemetria e calibrazione dati pista.

## API principali

In `optimizer.js`:

- `simulateLap(input)` → ritorna tempo sul giro e dettagli settore.
- `evaluateAeroDelta(baseInput, candidateAero)` → delta vs baseline + verdict.
- `optimizeAero(baseInput, domain)` → migliore setup nel dominio definito.
