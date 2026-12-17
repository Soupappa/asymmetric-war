import { cloneBalance, DEFAULT_BALANCE, mergeBalance } from './src/game/balance';
import { runSimulationBatch } from './src/game/simulation';
import liveBalance from './src/data/balance.json';
import { getUpgradeCost, getUpgrades } from './src/game/upgrades';

interface ScenarioDefinition {
  name: string;
  patch: unknown;
  initialUpgradeLevels?: Record<string, number>;
}

const counteredExponentialLevels: Record<string, number> = {
  c_credit_engine: 35,
  c_parallel_arsenals: 15,
  c_multi_targeting: 3,
  c_networked_defense: 35,
  c_media_campaign: 10,
  c_censorship: 8,
  c_war_fatigue_resist: 5,
  c_war_economy: 15,
  r_distributed_industry: 15,
  r_swarm_carriers: 15,
  r_recursive_warheads: 15,
  r_hydra_cells: 15,
};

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
  {
    name: 'Exponential stress',
    patch: {},
    initialUpgradeLevels: {
      c_credit_engine: 15,
      c_parallel_arsenals: 15,
      c_multi_targeting: 15,
      c_networked_defense: 15,
      r_distributed_industry: 15,
      r_swarm_carriers: 15,
      r_recursive_warheads: 15,
      r_hydra_cells: 15,
    },
  },
  {
    name: 'Countered exponential',
    patch: {},
    initialUpgradeLevels: counteredExponentialLevels,
  },
];

if (process.env.SIM_MATRIX === 'true') {
  const matrixCases = [
    { name: 'Matrix Control', launch: 1, targeting: 3, reload: 1 },
    { name: 'Matrix Throughput', launch: 3, targeting: 3, reload: 1 },
    { name: 'Matrix Targeting', launch: 1, targeting: 8, reload: 1 },
    { name: 'Matrix Mixed', launch: 3, targeting: 8, reload: 1 },
    { name: 'Matrix Total Arsenal', launch: 7, targeting: 3, reload: 1 },
    { name: 'Matrix Fast Reload', launch: 3, targeting: 8, reload: 0.5 },
  ];

  scenarios.push(...matrixCases.map((entry) => ({
    name: entry.name,
    patch: {
      simulation: {
        production: { minStrikeProductionTicks: entry.reload },
        combat: { autoLaunchStrikesPerTick: entry.launch },
      },
    },
    initialUpgradeLevels: {
      ...counteredExponentialLevels,
      c_multi_targeting: entry.targeting,
    },
  })));
}

if (process.env.SIM_POWER_MATRIX === 'true') {
  const powerValues = (process.env.SIM_POWER_VALUES ?? '0.6,0.7,0.8,0.9,1')
    .split(',')
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isFinite(value) && value >= 0);
  scenarios.push(...powerValues.map((strikePower) => ({
    name: `Power ${strikePower.toFixed(3)}`,
    patch: {
      coalition: {
        initial: { strikePower },
      },
      simulation: {
        production: { minStrikeProductionTicks: 1 },
        combat: { autoLaunchStrikesPerTick: 1 },
      },
    },
    initialUpgradeLevels: counteredExponentialLevels,
  })));
}

if (process.env.SIM_FINALIST === 'true') {
  const strikePower = Number(process.env.SIM_FINALIST_POWER ?? 0.64);
  const nuclearProgress = Number(process.env.SIM_FINALIST_NUCLEAR ?? 0.21);
  scenarios.push({
    name: 'Finalist',
    patch: {
      coalition: {
        initial: { strikePower },
      },
      regime: {
        nuclear: { progressPerTick: nuclearProgress },
      },
      simulation: {
        production: { minStrikeProductionTicks: 1 },
        combat: { autoLaunchStrikesPerTick: 1 },
      },
    },
    initialUpgradeLevels: counteredExponentialLevels,
  });
}

const gamesPerScenario = Number(process.env.SIM_GAMES ?? 100);
const maxTicks = Number(process.env.SIM_TICKS ?? 2_000);
const seedOffset = Number(process.env.SIM_SEED_OFFSET ?? 1);
const scenarioFilter = process.env.SIM_SCENARIO?.trim().toLowerCase();
const seeds = Array.from({ length: gamesPerScenario }, (_, index) => seedOffset + index);

for (const scenario of scenarios.filter((entry) => !scenarioFilter || entry.name.toLowerCase().includes(scenarioFilter))) {
  const currentGameBalance = mergeBalance(cloneBalance(DEFAULT_BALANCE), liveBalance);
  const balance = mergeBalance(currentGameBalance, scenario.patch);
  const summary = runSimulationBatch(balance, seeds, {
    maxTicks,
    sampleEvery: 50,
    initialUpgradeLevels: scenario.initialUpgradeLevels,
  });

  console.log(`\n=== ${scenario.name.toUpperCase()} — ${summary.games} GAMES ===`);
  console.log(`Coalition: ${(summary.coalitionWinRate * 100).toFixed(1)}% (${summary.coalitionWins})`);
  console.log(`Regime:    ${(summary.regimeWinRate * 100).toFixed(1)}% (${summary.regimeWins})`);
  console.log(`Unresolved: ${summary.unresolved}`);
  console.log(`Duration ticks: p10=${summary.p10Ticks}, median=${summary.medianTicks}, p90=${summary.p90Ticks}`);
  console.log(`Median industrial scale: ×${summary.medianIndustrialScale.toFixed(1)}`);
  console.log(`Median committed: $${Math.round(summary.medianCommittedUsd).toLocaleString()}`);
  console.log(`Coalition end state: economy=${summary.medianFinalEconomy.toFixed(1)}, support=${summary.medianFinalSupport.toFixed(1)}`);
  console.log(`End states: ${Object.entries(summary.winReasons).map(([reason, count]) => `${reason}=${count}`).join(', ')}`);
  if (process.env.SIM_DEBUG === 'true' && summary.results[0]) {
    const final = summary.results[0].finalState;
    const industrialLevels = Object.fromEntries(
      Object.entries(final.upgrades)
        .filter(([id]) => id.includes('credit_engine') || id.includes('arsenals') || id.includes('targeting') || id.includes('networked')
          || id.includes('distributed_industry') || id.includes('swarm_carriers') || id.includes('recursive_warheads') || id.includes('hydra_cells'))
        .map(([id, upgrade]) => [id, upgrade.level]),
    );
    console.log(`Debug debt=${Math.round(final.coalition.debt).toLocaleString()}, accumulated=${Math.round(final.coalition.totalDebtAccumulated).toLocaleString()}`);
    console.log(`Debug objects: bases=${final.regime.bases.length}, alive=${final.regime.bases.filter((base) => base.alive).length}, droneGroups=${final.regime.flyingDrones.length}, missileGroups=${final.regime.flyingMissiles.length}`);
    console.log(`Debug industrial levels: ${JSON.stringify(industrialLevels)}`);
    console.log(`Debug samples: ${summary.results[0].samples.map((sample) => `T${sample.tick}:$${Math.round(sample.warMachine.totalCommittedUsd / 1_000_000_000)}B`).join(' | ')}`);
    const researchSpend = getUpgrades(balance)
      .filter((upgrade) => upgrade.side === 'coalition')
      .reduce((sum, upgrade) => {
        const initialLevel = scenario.initialUpgradeLevels?.[upgrade.id] ?? 0;
        const finalLevel = final.upgrades[upgrade.id]?.level ?? 0;
        for (let level = initialLevel; level < finalLevel; level++) sum += getUpgradeCost(upgrade, level);
        return sum;
      }, 0);
    console.log(`Debug estimated coalition research spend=${Math.round(researchSpend).toLocaleString()}`);
  }
}
