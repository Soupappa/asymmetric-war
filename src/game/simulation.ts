import type { BalanceConfig } from './balance';
import { createInitialState, gameTick } from './engine';
import type { GamePhase, GameState, PlayerRole } from './types';

export interface SimulationOptions {
  seed: number;
  maxTicks?: number;
  sampleEvery?: number;
  role?: PlayerRole;
  initialUpgradeLevels?: Record<string, number>;
}

export interface SimulationSample {
  tick: number;
  phase: GamePhase;
  coalition: {
    debt: number;
    economy: number;
    publicSupport: number;
    handFree: number;
    strikesLaunched: number;
    fightersLaunched: number;
    interceptorsUsed: number;
  };
  regime: {
    money: number;
    fervor: number;
    dispersion: number;
    resilience: number;
    aliveMilitaryBases: number;
    dronesLaunched: number;
    missilesLaunched: number;
  };
  warMachine: {
    industrialScale: number;
    industrialEra: GameState['ledger']['industrialEra'];
    totalCommittedUsd: number;
    burnRateUsdPerTick: number;
    costOfStatusQuo: number;
    strategicMovementRate: number;
    materialCommittedTons: number;
  };
}

export interface SimulationResult {
  seed: number;
  ticks: number;
  winner: GameState['winner'];
  winReason: string;
  samples: SimulationSample[];
  finalState: GameState;
}

export interface SimulationBatchSummary {
  games: number;
  coalitionWins: number;
  regimeWins: number;
  unresolved: number;
  coalitionWinRate: number;
  regimeWinRate: number;
  medianTicks: number;
  p10Ticks: number;
  p90Ticks: number;
  medianIndustrialScale: number;
  medianCommittedUsd: number;
  winReasons: Record<string, number>;
  medianFinalEconomy: number;
  medianFinalSupport: number;
  results: SimulationResult[];
}

function sampleState(state: GameState): SimulationSample {
  return {
    tick: state.tick,
    phase: state.phase,
    coalition: {
      debt: state.coalition.debt,
      economy: state.coalition.economy,
      publicSupport: state.coalition.publicSupport,
      handFree: state.coalition.handFree,
      strikesLaunched: state.coalition.totalStrikes,
      fightersLaunched: state.coalition.totalFightersLaunched,
      interceptorsUsed: state.coalition.totalPatriotShots,
    },
    regime: {
      money: state.regime.money,
      fervor: state.regime.fervor,
      dispersion: state.regime.dispersion,
      resilience: state.regime.resilience,
      aliveMilitaryBases: state.regime.bases.filter((base) => base.alive && base.type === 'military').length,
      dronesLaunched: state.regime.totalDronesLaunched,
      missilesLaunched: state.regime.totalMissilesLaunched,
    },
    warMachine: {
      industrialScale: state.ledger.industrialScale,
      industrialEra: state.ledger.industrialEra,
      totalCommittedUsd: state.ledger.totalCommittedUsd,
      burnRateUsdPerTick: state.ledger.burnRateUsdPerTick,
      costOfStatusQuo: state.ledger.costOfStatusQuo,
      strategicMovementRate: state.ledger.strategicMovementRate,
      materialCommittedTons: state.ledger.materialCommittedTons,
    },
  };
}

export function runHeadlessSimulation(balance: BalanceConfig, options: SimulationOptions): SimulationResult {
  const maxTicks = Math.max(1, Math.floor(options.maxTicks ?? 2_000));
  const sampleEvery = Math.max(1, Math.floor(options.sampleEvery ?? 25));
  let state = createInitialState(balance, options.seed, options.initialUpgradeLevels);
  state.role = options.role ?? 'observer';
  state.running = true;
  state.autoFireCoalition = true;
  state.autoFireRegime = true;

  const samples: SimulationSample[] = [sampleState(state)];

  while (!state.gameOver && state.tick < maxTicks) {
    state = gameTick(state, balance);
    if (state.tick % sampleEvery === 0 || state.gameOver) samples.push(sampleState(state));
  }

  return {
    seed: state.seed,
    ticks: state.tick,
    winner: state.winner,
    winReason: state.winReason,
    samples,
    finalState: state,
  };
}

function percentile(sorted: number[], fraction: number): number {
  if (sorted.length === 0) return 0;
  const index = Math.min(sorted.length - 1, Math.max(0, Math.round((sorted.length - 1) * fraction)));
  return sorted[index];
}

export function summarizeSimulationBatch(results: SimulationResult[]): SimulationBatchSummary {
  const durations = results.map((result) => result.ticks).sort((a, b) => a - b);
  const industrialScales = results.map((result) => result.finalState.ledger.industrialScale).sort((a, b) => a - b);
  const committedUsd = results.map((result) => result.finalState.ledger.totalCommittedUsd).sort((a, b) => a - b);
  const finalEconomy = results.map((result) => result.finalState.coalition.economy).sort((a, b) => a - b);
  const finalSupport = results.map((result) => result.finalState.coalition.publicSupport).sort((a, b) => a - b);
  const coalitionWins = results.filter((result) => result.winner === 'coalition').length;
  const regimeWins = results.filter((result) => result.winner === 'regime').length;
  const games = results.length;
  const winReasons = results.reduce<Record<string, number>>((counts, result) => {
    const reason = result.winReason || 'Unresolved';
    counts[reason] = (counts[reason] ?? 0) + 1;
    return counts;
  }, {});

  return {
    games,
    coalitionWins,
    regimeWins,
    unresolved: games - coalitionWins - regimeWins,
    coalitionWinRate: games === 0 ? 0 : coalitionWins / games,
    regimeWinRate: games === 0 ? 0 : regimeWins / games,
    medianTicks: percentile(durations, 0.5),
    p10Ticks: percentile(durations, 0.1),
    p90Ticks: percentile(durations, 0.9),
    medianIndustrialScale: percentile(industrialScales, 0.5),
    medianCommittedUsd: percentile(committedUsd, 0.5),
    winReasons,
    medianFinalEconomy: percentile(finalEconomy, 0.5),
    medianFinalSupport: percentile(finalSupport, 0.5),
    results,
  };
}

export function runSimulationBatch(
  balance: BalanceConfig,
  seeds: number[],
  options: Omit<SimulationOptions, 'seed'> = {},
): SimulationBatchSummary {
  return summarizeSimulationBatch(seeds.map((seed) => runHeadlessSimulation(balance, { ...options, seed })));
}

