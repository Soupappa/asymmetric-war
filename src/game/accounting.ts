import { getIndustrialEra } from './industrial';
import type { GameState, WarLedger } from './types';

const COALITION_UNIT_USD = 1_000_000;
const REGIME_UNIT_USD = 20_000;
const SMOOTHING = 0.08;

export interface AccountingEvents {
  basesDestroyed: number;
  fakeBasesDestroyed: number;
  radarsDestroyed: number;
}

function strategicBalance(state: GameState): number {
  const aliveMilitary = state.regime.bases.filter((base) => base.alive && base.type === 'military').length;
  const militarySurvival = aliveMilitary / Math.max(1, state.regime.totalBasesBuilt);
  const coalitionViability = state.coalition.handFree / 100;
  return coalitionViability - militarySurvival;
}

export function createInitialWarLedger(state: GameState): WarLedger {
  const balance = strategicBalance(state);
  return {
    coalitionCommittedUsd: 0,
    regimeCommittedUsd: 0,
    totalCommittedUsd: 0,
    burnRateUsdPerTick: 0,
    materialCommittedTons: 0,
    materialDestroyedTons: 0,
    strategicBalance: balance,
    initialStrategicBalance: balance,
    strategicMovementRate: 0,
    costOfStatusQuo: 0,
    industrialScale: 1,
    industrialEra: 'localized',
  };
}

export function updateWarLedger(state: GameState, previous: GameState, events: AccountingEvents): void {
  const ledger = state.ledger;
  const coalitionSpend = Math.max(0, state.coalition.totalDebtAccumulated - previous.coalition.totalDebtAccumulated);
  const regimeSpend = Math.max(0, state.regime.totalMoneySpent - previous.regime.totalMoneySpent);
  const coalitionUsd = coalitionSpend * COALITION_UNIT_USD;
  const regimeUsd = regimeSpend * REGIME_UNIT_USD;
  const tickBurn = coalitionUsd + regimeUsd;

  ledger.coalitionCommittedUsd += coalitionUsd;
  ledger.regimeCommittedUsd += regimeUsd;
  ledger.totalCommittedUsd = ledger.coalitionCommittedUsd + ledger.regimeCommittedUsd;
  ledger.burnRateUsdPerTick = ledger.burnRateUsdPerTick * (1 - SMOOTHING) + tickBurn * SMOOTHING;

  const dronesLaunched = Math.max(0, state.regime.totalDronesLaunched - previous.regime.totalDronesLaunched);
  const missilesLaunched = Math.max(0, state.regime.totalMissilesLaunched - previous.regime.totalMissilesLaunched);
  const strikesLaunched = Math.max(0, state.coalition.totalStrikes - previous.coalition.totalStrikes);
  const fightersLaunched = Math.max(0, state.coalition.totalFightersLaunched - previous.coalition.totalFightersLaunched);
  const interceptorShots = Math.max(0, state.coalition.totalPatriotShots - previous.coalition.totalPatriotShots);
  ledger.materialCommittedTons += dronesLaunched * 0.05 + missilesLaunched * 1.5 + strikesLaunched * 0.45
    + fightersLaunched * 15 + interceptorShots * 0.9;

  const dronesDestroyed = Math.max(0, state.coalition.totalDronesIntercepted - previous.coalition.totalDronesIntercepted);
  const missilesDestroyed = Math.max(0, state.coalition.totalMissilesIntercepted - previous.coalition.totalMissilesIntercepted);
  ledger.materialDestroyedTons += dronesDestroyed * 0.05 + missilesDestroyed * 1.5
    + events.basesDestroyed * 80 + events.fakeBasesDestroyed * 5 + events.radarsDestroyed * 12;

  const nextStrategicBalance = strategicBalance(state);
  const tickMovement = Math.abs(nextStrategicBalance - ledger.strategicBalance);
  ledger.strategicMovementRate = ledger.strategicMovementRate * (1 - SMOOTHING) + tickMovement * SMOOTHING;
  ledger.strategicBalance = nextStrategicBalance;

  const durableDisplacement = Math.abs(nextStrategicBalance - ledger.initialStrategicBalance) * 100;
  ledger.costOfStatusQuo = ledger.totalCommittedUsd / (1 + durableDisplacement);

  const industrial = getIndustrialEra(state);
  ledger.industrialScale = industrial.scale;
  ledger.industrialEra = industrial.era;
}

