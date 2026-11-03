import { describe, expect, it } from 'vitest';
import { cloneBalance, DEFAULT_BALANCE } from '../game/balance';
import { createInitialState } from '../game/engine';
import { getCoalitionIndustrialProfile, getIndustrialEra, getRegimeIndustrialProfile } from '../game/industrial';
import { DEFAULT_SCENARIOS } from '../game/scenarios';
import { runHeadlessSimulation } from '../game/simulation';

describe('upgrade-driven industrial escalation', () => {
  it('crosses production milestones through upgrades rather than elapsed time', () => {
    const state = createInitialState(cloneBalance(DEFAULT_BALANCE), 7);
    state.tick = 100_000;

    expect(getIndustrialEra(state).era).toBe('localized');

    state.upgrades.c_parallel_arsenals.level = 5;
    state.upgrades.c_networked_defense.level = 5;
    state.upgrades.r_swarm_carriers.level = 5;
    state.upgrades.r_recursive_warheads.level = 5;

    expect(getCoalitionIndustrialProfile(state).strikeBatch).toBeGreaterThan(1);
    expect(getCoalitionIndustrialProfile(state).interceptorCoverage).toBeGreaterThan(1);
    expect(getRegimeIndustrialProfile(state).dronePayload).toBeGreaterThan(1);
    expect(getRegimeIndustrialProfile(state).missilePayload).toBeGreaterThan(1);
  });

  it('compounds several dimensions into orders of magnitude', () => {
    const state = createInitialState(cloneBalance(DEFAULT_BALANCE), 8);
    for (const id of ['c_credit_engine', 'c_parallel_arsenals', 'c_multi_targeting', 'c_networked_defense']) {
      state.upgrades[id].level = 30;
    }
    for (const id of ['r_distributed_industry', 'r_swarm_carriers', 'r_recursive_warheads', 'r_hydra_cells']) {
      state.upgrades[id].level = 30;
    }

    expect(getIndustrialEra(state).scale).toBeGreaterThan(100);
    expect(getIndustrialEra(state).era).not.toBe('localized');
  });

  it('starts the black-hole scenario from its declared upgrade levels', () => {
    const scenario = DEFAULT_SCENARIOS.find((candidate) => candidate.id === 'black_hole');
    const state = createInitialState(cloneBalance(DEFAULT_BALANCE), 81, scenario?.initialUpgradeLevels);

    expect(scenario).toBeDefined();
    expect(state.upgrades.c_credit_engine.level).toBe(35);
    expect(state.upgrades.r_hydra_cells.level).toBe(15);
    expect(state.ledger.industrialEra).toBe('black-hole');
    expect(state.phase).toBe('late');
  });

  it('records resource burn and material throughput during a match', () => {
    const result = runHeadlessSimulation(cloneBalance(DEFAULT_BALANCE), {
      seed: 9,
      maxTicks: 50,
      sampleEvery: 5,
    });

    expect(result.finalState.ledger.totalCommittedUsd).toBeGreaterThan(0);
    expect(result.finalState.ledger.materialCommittedTons).toBeGreaterThan(0);
    expect(result.finalState.ledger.costOfStatusQuo).toBeGreaterThan(0);
  });
});

