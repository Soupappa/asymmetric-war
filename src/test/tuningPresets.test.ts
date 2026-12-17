import { describe, expect, it } from 'vitest';
import { BALANCE_TUNING_PRESETS, buildTuningPresetBalance } from '../game/tuningPresets';

describe('tested tuning presets', () => {
  it('exposes stable, unique presets', () => {
    expect(BALANCE_TUNING_PRESETS).toHaveLength(6);
    expect(new Set(BALANCE_TUNING_PRESETS.map((preset) => preset.id)).size).toBe(6);
  });

  it('rebuilds the tactical reload curve coherently', () => {
    const preset = BALANCE_TUNING_PRESETS.find((entry) => entry.id === 'duel_tactique');
    expect(preset).toBeDefined();
    const balance = buildTuningPresetBalance(preset!);

    expect(balance.coalition.initial.interceptorRechargeTime).toBe(9);
    expect(balance.coalition.patriots.minInterceptorReloadTicks).toBe(1);
    expect(balance.upgrades.c_interceptor_reload.interceptorBaseRechargeTime).toBe(9);
    expect(balance.upgrades.c_interceptor_reload.interceptorRechargeReductionPerLevel).toBe(1);
  });

  it('rebuilds the retained long-war anchor', () => {
    const preset = BALANCE_TUNING_PRESETS.find((entry) => entry.id === 'guerre_longue_35');
    expect(preset).toBeDefined();
    const balance = buildTuningPresetBalance(preset!);

    expect(balance.global.militaryBaseCount).toBe(35);
    expect(balance.regime.initial.initialMissileStock).toBe(60);
    expect(balance.coalition.initial.interceptorStock).toBe(48);
    expect(balance.simulation.combat.naturalSupportDecayPerTick).toBe(0.001);
  });
});
