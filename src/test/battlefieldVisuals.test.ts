import { describe, expect, it } from 'vitest';
import { fitVisualVolleyToCapacity, getVisualVolleyStagger, planVisualInterception, planVisualVolley } from '../game/battlefieldVisuals';

describe('battlefield visual planning', () => {
  it('caps exponential volleys while preserving their represented mass', () => {
    const plan = planVisualVolley(10_000, 'missile');
    expect(plan.count).toBe(420);
    expect(plan.count * plan.weight).toBeGreaterThanOrEqual(10_000);
  });

  it('keeps small volleys one visual object per weapon', () => {
    expect(planVisualVolley(7, 'missile')).toEqual({ count: 7, weight: 1 });
    expect(planVisualVolley(180, 'missile')).toEqual({ count: 180, weight: 1 });
    expect(planVisualVolley(0, 'drone')).toEqual({ count: 0, weight: 0 });
  });

  it('compresses large volleys into a short launch window, including at x10', () => {
    const normalStagger = getVisualVolleyStagger(420, 1, 0.035);
    const fastStagger = getVisualVolleyStagger(420, 10, 0.035);
    expect(normalStagger * 419).toBeLessThanOrEqual(1.2);
    expect(fastStagger * 419).toBeLessThanOrEqual(0.4);
  });

  it('keeps active object counts bounded while preserving salvo weight', () => {
    const fitted = fitVisualVolleyToCapacity(10_000, 36, 7);
    expect(fitted.count).toBe(7);
    expect(fitted.count * fitted.weight).toBeGreaterThanOrEqual(10_000);
    expect(fitVisualVolleyToCapacity(10_000, 36, 0)).toEqual({ count: 0, weight: 0 });
  });

  it('gives target and interceptor the same time to the meeting point', () => {
    const targetProgress = 0.7;
    const targetBaseSpeed = 0.1;
    const plan = planVisualInterception(targetProgress, targetBaseSpeed);
    const targetTime = (plan.meetingProgress - targetProgress) / targetBaseSpeed;
    const interceptorTime = 1 / plan.interceptorBaseSpeed;

    expect(plan.meetingProgress).toBeGreaterThan(targetProgress);
    expect(plan.meetingProgress).toBeLessThan(1);
    expect(interceptorTime).toBeCloseTo(targetTime, 8);
  });
});
