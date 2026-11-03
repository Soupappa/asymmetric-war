import { describe, expect, it } from 'vitest';
import { cloneBalance, DEFAULT_BALANCE } from '../game/balance';
import { createInitialState, gameTick } from '../game/engine';
import { runHeadlessSimulation } from '../game/simulation';

describe('deterministic simulation', () => {
  it('replays the same match exactly from the same seed', () => {
    const first = runHeadlessSimulation(cloneBalance(DEFAULT_BALANCE), {
      seed: 42,
      maxTicks: 300,
      sampleEvery: 10,
    });
    const replay = runHeadlessSimulation(cloneBalance(DEFAULT_BALANCE), {
      seed: 42,
      maxTicks: 300,
      sampleEvery: 10,
    });

    expect(replay).toEqual(first);
  });

  it('produces a different battlefield from a different seed', () => {
    const first = createInitialState(cloneBalance(DEFAULT_BALANCE), 10);
    const second = createInitialState(cloneBalance(DEFAULT_BALANCE), 11);

    expect(second.regime.bases.map(({ x, y }) => ({ x, y }))).not.toEqual(
      first.regime.bases.map(({ x, y }) => ({ x, y })),
    );
  });

  it('advances exactly one tick per engine cycle', () => {
    const balance = cloneBalance(DEFAULT_BALANCE);
    const initial = createInitialState(balance, 123);
    initial.role = 'observer';

    const next = gameTick(initial, balance);

    expect(initial.tick).toBe(0);
    expect(next.tick).toBe(1);
  });
});

