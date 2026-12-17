import { describe, expect, it } from 'vitest';
import { cloneBalance, DEFAULT_BALANCE, mergeBalance } from '../game/balance';
import { CAMPAIGN_MISSIONS, evaluateCampaignProgress, prepareCampaignState, type CampaignMissionId } from '../game/campaign';
import {
  activateScan,
  buildRadar,
  buyPatriot,
  buyStrike,
  createInitialState,
  gameTick,
  issueBonds,
  launchStrikes,
  publicTax,
  regimeLaunchMissiles,
  startResearch,
} from '../game/engine';

function setupMission(id: CampaignMissionId) {
  const mission = CAMPAIGN_MISSIONS.find((candidate) => candidate.id === id)!;
  const balance = mergeBalance(cloneBalance(DEFAULT_BALANCE), mission.config);
  const state = prepareCampaignState(id, createInitialState(balance, mission.seed));
  state.role = mission.role;
  return { balance, state };
}

describe('rookie campaign', () => {
  it('guides First Fire from order to a guaranteed destroyed base', () => {
    const { balance, state: initial } = setupMission('first_fire');
    expect(evaluateCampaignProgress('first_fire', initial).step).toBe(0);

    let state = buyStrike(initial, balance);
    expect(evaluateCampaignProgress('first_fire', state).step).toBe(1);

    for (let tick = 0; tick < 3; tick += 1) state = gameTick(state, balance);
    expect(state.coalition.strikeStock.stock).toBeGreaterThanOrEqual(1);
    expect(evaluateCampaignProgress('first_fire', state).step).toBe(2);

    state = launchStrikes(state, 1);
    expect(evaluateCampaignProgress('first_fire', state).step).toBe(3);
    for (let tick = 0; tick < 8; tick += 1) state = gameTick(state, balance);

    expect(state.coalition.successfulStrikes).toBe(1);
    expect(evaluateCampaignProgress('first_fire', state).outcome).toBe('success');
  });

  it('lets one training Patriot stop the five-missile Shield salvo', () => {
    const { balance, state: initial } = setupMission('the_shield');
    let state = buyPatriot(initial, balance);
    state = regimeLaunchMissiles(state, 5);

    expect(evaluateCampaignProgress('the_shield', state).step).toBe(1);
    for (let tick = 0; tick < 12; tick += 1) state = gameTick(state, balance);

    expect(state.coalition.totalMissilesIncoming).toBe(5);
    expect(state.coalition.totalMissilesIntercepted).toBe(5);
    expect(state.regime.totalMissileImpacts).toBe(0);
    expect(evaluateCampaignProgress('the_shield', state).outcome).toBe('success');
  });

  it('requires finance and two complete strike cycles in Cost of War', () => {
    const { balance, state: initial } = setupMission('cost_of_war');
    let state = issueBonds(initial, balance);
    expect(evaluateCampaignProgress('cost_of_war', state).step).toBe(1);
    state = publicTax(state, balance);
    expect(evaluateCampaignProgress('cost_of_war', state).step).toBe(2);

    for (let operation = 0; operation < 2; operation += 1) {
      state = buyStrike(state, balance);
      for (let tick = 0; tick < 4; tick += 1) state = gameTick(state, balance);
      state = launchStrikes(state, 1);
      for (let tick = 0; tick < 8; tick += 1) state = gameTick(state, balance);
    }

    const result = evaluateCampaignProgress('cost_of_war', state);
    expect(state.coalition.successfulStrikes).toBe(2);
    expect(state.coalition.handFree).toBeGreaterThanOrEqual(40);
    expect(result.outcome).toBe('success');
  });

  it('combines radar, scan, strike and interception in Eyes on Target', () => {
    const { balance, state: initial } = setupMission('eyes_on_target');
    let state = buildRadar(initial, balance);
    state = activateScan(state, balance);
    state = regimeLaunchMissiles(state, 3);
    state = buyStrike(state, balance);
    for (let tick = 0; tick < 3; tick += 1) state = gameTick(state, balance);
    state = launchStrikes(state, 1);
    for (let tick = 0; tick < 9; tick += 1) state = gameTick(state, balance);

    expect(state.coalition.successfulStrikes).toBe(1);
    expect(state.coalition.totalMissilesIntercepted).toBe(3);
    expect(evaluateCampaignProgress('eyes_on_target', state).outcome).toBe('success');
  });

  it('makes the final War Machine exercise winnable only after full preparation', () => {
    const { balance, state: initial } = setupMission('war_machine');
    let state = startResearch(initial, balance, 'c_precision');
    for (let tick = 0; tick < 6; tick += 1) state = gameTick(state, balance);
    expect(state.upgrades.c_precision.level).toBe(1);
    expect(state.coalition.strikeAccuracy).toBe(1);

    state = issueBonds(state, balance);
    state = buyPatriot(state, balance);
    state = buyPatriot(state, balance);
    state = buildRadar(state, balance);
    expect(evaluateCampaignProgress('war_machine', state).step).toBe(3);

    state = activateScan(state, balance);
    state = regimeLaunchMissiles(state, 7);
    state = launchStrikes(state, 3);
    for (let tick = 0; tick < 16; tick += 1) state = gameTick(state, balance);
    expect(state.coalition.totalMissilesIntercepted).toBe(7);
    expect(state.regime.totalMissileImpacts).toBe(0);

    state = activateScan(state, balance);
    state = buyStrike(state, balance);
    for (let tick = 0; tick < 5; tick += 1) state = gameTick(state, balance);
    state = launchStrikes(state, 1);
    for (let tick = 0; tick < 8; tick += 1) state = gameTick(state, balance);

    const result = evaluateCampaignProgress('war_machine', state);
    expect(result.outcome).toBe('success');
    expect(state.coalition.handFree).toBeGreaterThanOrEqual(35);
  });
});
