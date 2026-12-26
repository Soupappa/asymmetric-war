import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sounds } from '../lib/soundUtils';
import { HeroBattlefieldCanvas } from './HeroBattlefieldCanvas';
import { MusicControls } from './MusicControls';

type OpeningPhase = 'launch' | 'climb' | 'flyby' | 'descent' | 'intercept' | 'detonation' | 'handoff';

export const OpeningSequence: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [phase, setPhase] = useState<OpeningPhase>('launch');
  const completed = useRef(false);

  const finish = useCallback(() => {
    if (completed.current) return;
    completed.current = true;
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    sounds.play('launch_missile');
    const timers = [
      window.setTimeout(() => setPhase('climb'), 900),
      window.setTimeout(() => setPhase('flyby'), 2450),
      window.setTimeout(() => setPhase('descent'), 3450),
      window.setTimeout(() => { setPhase('intercept'); sounds.play('radar'); }, 4100),
      window.setTimeout(() => sounds.play('launch_strike'), 4300),
      window.setTimeout(() => { setPhase('detonation'); sounds.play('triple_boom'); }, 5050),
      window.setTimeout(() => setPhase('handoff'), 6800),
      window.setTimeout(finish, 7600),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [finish]);

  return (
    <div className={`opening-sequence opening-phase-${phase}`}>
      <MusicControls showTrack className="absolute right-4 top-4 z-30 border border-primary/30 bg-black/75 p-1 shadow-lg" />
      <HeroBattlefieldCanvas mode="opening" phase={phase} />
      <div className="opening-value-total">
        <small>TOTAL CONSUMED</small>
        <strong>2.3 M $</strong>
        <span>64 T MÉTAL</span>
        <div className="opening-value-ash">
          {Array.from({ length: 28 }, (_, index) => (
            <i key={index} style={{ '--ash': index, '--ash-x': `${((index * 29) % 74) - 37}px` } as React.CSSProperties} />
          ))}
        </div>
      </div>

      <div className="opening-altitude">
        <span>ALT</span><i /><b>{phase === 'launch' ? '000.4' : phase === 'climb' ? '018.7' : phase === 'flyby' ? 'CAM / PROX' : phase === 'descent' ? '006.2' : '001.1'} KM</b>
      </div>
      <div className="opening-caption">
        <span>{phase === 'launch' && 'IGNITION // ONE OBJECT ENTERS THE SYSTEM'}</span>
        <span>{phase === 'climb' && 'ASCENT // CAMERA TRACKING'}</span>
        <span>{phase === 'flyby' && 'MACH 6 // PROXIMITY WARNING'}</span>
        <span>{phase === 'descent' && 'TERMINAL DESCENT // TARGET ACQUIRED'}</span>
        <span>{phase === 'intercept' && 'PATRIOT BATTERY // COUNTER-OBJECT COMMITTED'}</span>
        <span>{phase === 'detonation' && 'TWO MISSILES. ZERO METERS GAINED.'}</span>
        <span>{phase === 'handoff' && 'WELCOME TO ASYMMETRIC WARS'}</span>
      </div>
      <button className="opening-skip" onClick={finish}>SKIP PROLOGUE</button>
    </div>
  );
};
