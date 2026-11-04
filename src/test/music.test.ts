import { describe, expect, it } from 'vitest';
import { buildRandomMusicCycle, MUSIC_TRACKS } from '../lib/musicManager';

describe('music playlist', () => {
  it('always reserves Space Wars for the opening track', () => {
    expect(MUSIC_TRACKS[0].id).toBe('space-wars');
  });

  it('shuffles every other track once per cycle', () => {
    const cycle = buildRandomMusicCycle(0, () => 0);
    expect(cycle).toHaveLength(MUSIC_TRACKS.length - 1);
    expect(new Set(cycle).size).toBe(cycle.length);
    expect(cycle).toEqual(expect.arrayContaining([1, 2, 3, 4]));
    expect(cycle).not.toContain(0);
  });

  it('does not immediately repeat the last track when a cycle restarts', () => {
    for (let currentIndex = 1; currentIndex < MUSIC_TRACKS.length; currentIndex += 1) {
      expect(buildRandomMusicCycle(currentIndex, () => 0)[0]).not.toBe(currentIndex);
    }
  });
});
