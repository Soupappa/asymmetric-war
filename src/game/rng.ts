/**
 * Small deterministic PRNG used by the simulation engine.
 *
 * Keeping the state inside GameState makes a complete match reproducible from
 * one seed, including AI choices, targeting, interception, and commentary.
 */

export interface RandomState {
  rngState: number;
}

const NON_ZERO_FALLBACK = 0x6d2b79f5;

export function normalizeSeed(seed: number): number {
  const normalized = Number.isFinite(seed) ? seed >>> 0 : NON_ZERO_FALLBACK;
  return normalized === 0 ? NON_ZERO_FALLBACK : normalized;
}

export function nextRandom(holder: RandomState): number {
  let value = normalizeSeed(holder.rngState);
  value ^= value << 13;
  value ^= value >>> 17;
  value ^= value << 5;
  holder.rngState = value >>> 0;
  return holder.rngState / 0x1_0000_0000;
}

export function createRuntimeSeed(): number {
  return normalizeSeed((Date.now() >>> 0) ^ Math.floor(Math.random() * 0xffff_ffff));
}

