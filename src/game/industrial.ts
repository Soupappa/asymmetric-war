import type { GameState } from './types';

const MILESTONE_EVERY = 5;

function level(state: GameState, id: string): number {
  return state.upgrades[id]?.level ?? 0;
}

function milestones(upgradeLevel: number): number {
  return Math.floor(upgradeLevel / MILESTONE_EVERY);
}

function geometric(perLevel: number, upgradeLevel: number): number {
  return Math.pow(1 + perLevel, upgradeLevel);
}

export interface CoalitionIndustrialProfile {
  creditMultiplier: number;
  toleranceMultiplier: number;
  strikeBatch: number;
  fighterBatch: number;
  strikeTargetCoverage: number;
  interceptorCoverage: number;
  scale: number;
}

export interface RegimeIndustrialProfile {
  incomeMultiplier: number;
  dronePayload: number;
  missilePayload: number;
  baseBatch: number;
  scale: number;
}

export type IndustrialEra = 'localized' | 'industrial' | 'runaway' | 'black-hole';

export function getCoalitionIndustrialProfile(state: GameState): CoalitionIndustrialProfile {
  const credit = level(state, 'c_credit_engine');
  const arsenals = level(state, 'c_parallel_arsenals');
  const targeting = level(state, 'c_multi_targeting');
  const defense = level(state, 'c_networked_defense');

  const creditMultiplier = geometric(0.12, credit);
  const strikeBatch = Math.max(1, Math.floor(geometric(0.1, arsenals)) + milestones(arsenals));
  const fighterBatch = Math.max(1, 1 + milestones(arsenals));
  const strikeTargetCoverage = Math.max(1, Math.floor(geometric(0.08, targeting)) + milestones(targeting));
  const interceptorCoverage = Math.max(1, Math.floor(geometric(0.08, defense)) + milestones(defense));
  const toleranceMultiplier = geometric(0.12, credit);

  return {
    creditMultiplier,
    toleranceMultiplier,
    strikeBatch,
    fighterBatch,
    strikeTargetCoverage,
    interceptorCoverage,
    scale: creditMultiplier * strikeBatch * strikeTargetCoverage * interceptorCoverage,
  };
}

export function getRegimeIndustrialProfile(state: GameState): RegimeIndustrialProfile {
  const industry = level(state, 'r_distributed_industry');
  const carriers = level(state, 'r_swarm_carriers');
  const warheads = level(state, 'r_recursive_warheads');
  const hydra = level(state, 'r_hydra_cells');

  const incomeMultiplier = geometric(0.13, industry);
  const dronePayload = Math.max(1, Math.floor(geometric(0.11, carriers)) + milestones(carriers));
  const missilePayload = Math.max(1, Math.floor(geometric(0.1, warheads)) + milestones(warheads));
  const baseBatch = Math.max(1, 1 + milestones(hydra));

  return {
    incomeMultiplier,
    dronePayload,
    missilePayload,
    baseBatch,
    scale: incomeMultiplier * dronePayload * missilePayload * baseBatch,
  };
}

export function getIndustrialEra(state: GameState): { era: IndustrialEra; scale: number } {
  const coalition = getCoalitionIndustrialProfile(state);
  const regime = getRegimeIndustrialProfile(state);
  const scale = Math.sqrt(coalition.scale * regime.scale);

  if (scale >= 1_000) return { era: 'black-hole', scale };
  if (scale >= 100) return { era: 'runaway', scale };
  if (scale >= 10) return { era: 'industrial', scale };
  return { era: 'localized', scale };
}

export function getNextMilestone(levelValue: number): number {
  return Math.ceil((levelValue + 1) / MILESTONE_EVERY) * MILESTONE_EVERY;
}

