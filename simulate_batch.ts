import { cloneBalance, DEFAULT_BALANCE, mergeBalance } from './src/game/balance';
import { runSimulationBatch } from './src/game/simulation';
import liveBalance from './src/data/balance.json';

interface ScenarioDefinition {
  name: string;
  patch: unknown;
}

const scenarios: ScenarioDefinition[] = [
  {
    name: 'Baseline',
    patch: {},
  },
  {
    name: 'Hydra',
    patch: {
      regime: {
        initial: { baseCost: 25, moneyRegen: 4 },
        build: { militaryBuildTicks: 4 },
      },
    },
  },
  {
    name: 'Thunderbolt',
    patch: {
      coalition: {
        initial: { strikeProductionTime: 1, strikeAccuracy: 0.7 },
      },
      simulation: {
        autoBuy: { strikeOrderDebt: 400 },
      },
    },
  },
  {
    name: 'Attrition',
    patch: {
      global: { coalitionPibBase: 300_000 },
      coalition: {
        economy: { maintenancePerPatriot: 100 },
      },
      regime: {
        oilShipping: { baseCost: 10 },
      },
    },
  },
];

const gamesPerScenario = Number(process.env.SIM_GAMES ?? 100);
const maxTicks = Number(process.env.SIM_TICKS ?? 2_000);
const seedOffset = Number(process.env.SIM_SEED_OFFSET ?? 1);
const seeds = Array.from({ length: gamesPerScenario }, (_, index) => seedOffset + index);

for (const scenario of scenarios) {
  const currentGameBalance = mergeBalance(cloneBalance(DEFAULT_BALANCE), liveBalance);
  const balance = mergeBalance(currentGameBalance, scenario.patch);
  const summary = runSimulationBatch(balance, seeds, { maxTicks, sampleEvery: 50 });

  console.log(`\n=== ${scenario.name.toUpperCase()} — ${summary.games} GAMES ===`);
  console.log(`Coalition: ${(summary.coalitionWinRate * 100).toFixed(1)}% (${summary.coalitionWins})`);
  console.log(`Regime:    ${(summary.regimeWinRate * 100).toFixed(1)}% (${summary.regimeWins})`);
  console.log(`Unresolved: ${summary.unresolved}`);
  console.log(`Duration ticks: p10=${summary.p10Ticks}, median=${summary.medianTicks}, p90=${summary.p90Ticks}`);
}
