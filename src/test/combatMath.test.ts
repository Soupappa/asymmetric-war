import { describe, expect, it } from 'vitest';
import { calculateStrikeTargetAttempts } from '../game/combatMath';

describe('strike target attempts', () => {
  it('combines salvo size, multi-target coverage and strike power', () => {
    expect(calculateStrikeTargetAttempts(2, 3, 1, () => 0.5)).toBe(6);
  });

  it('preserves fractional strike power as an expected extra target', () => {
    expect(calculateStrikeTargetAttempts(1, 1, 1.9, () => 0.1)).toBe(2);
    expect(calculateStrikeTargetAttempts(1, 1, 1.9, () => 0.95)).toBe(1);
    expect(calculateStrikeTargetAttempts(1, 1, 0.35, () => 0.2)).toBe(1);
    expect(calculateStrikeTargetAttempts(1, 1, 0.35, () => 0.5)).toBe(0);
  });

  it('never creates attempts from invalid negative inputs', () => {
    expect(calculateStrikeTargetAttempts(-1, 2, 1, () => 0)).toBe(0);
    expect(calculateStrikeTargetAttempts(1, 2, -1, () => 0)).toBe(0);
  });
});
