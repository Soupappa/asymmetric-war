import React, { useEffect, useRef, useState } from 'react';
import { sounds } from '../lib/soundUtils';

type OpeningPhase = 'launch' | 'climb' | 'flyby' | 'descent' | 'intercept' | 'detonation' | 'handoff';

const debris = Array.from({ length: 32 }, (_, index) => ({
  x: Math.round(Math.cos(index * 2.399) * (65 + (index % 7) * 16)),
  y: Math.round(Math.sin(index * 2.399) * (58 + (index % 5) * 18)),
  delay: (index % 8) * 14,
}));

export const OpeningSequence: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [phase, setPhase] = useState<OpeningPhase>('launch');
  const completed = useRef(false);

  const finish = () => {
    if (completed.current) return;
    completed.current = true;
    onComplete();
  };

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
  }, []);

  return (
    <div className={`opening-sequence opening-phase-${phase}`}>
      <div className="opening-terrain">
        <div className="opening-terrain-grid" />
        <div className="opening-river" />
        <div className="opening-ridges">
          {Array.from({ length: 8 }, (_, index) => <i key={index} style={{ '--ridge': index } as React.CSSProperties} />)}
        </div>
        <div className="opening-target"><span /><span /><b>TARGET 04</b></div>
        <div className="opening-launch-site"><span /><i /><b>LAUNCH SITE</b></div>
      </div>

      <div className="opening-flight-layer">
        <div className="opening-missile-shadow" />
        <div className="opening-missile" aria-label="Missile montant puis plongeant vers sa cible">
          <span className="opening-missile-nose" /><span className="opening-missile-body" /><span className="opening-missile-band" />
          <span className="opening-missile-fin opening-missile-fin-top" /><span className="opening-missile-fin opening-missile-fin-bottom" />
          <span className="opening-missile-flame" /><span className="opening-missile-vapor" />
        </div>
        <div className="opening-value-tag opening-value-missile">
          <small>INBOUND ASSET</small><strong>12 M $</strong><span>3.2 T METAL</span>
        </div>
        <div className="opening-patriot">
          <span className="opening-patriot-nose" /><span className="opening-patriot-body" /><span className="opening-patriot-fin" />
          <span className="opening-patriot-flame" />
        </div>
        <div className="opening-value-tag opening-value-patriot">
          <small>COUNTER-ASSET</small><strong>6 M $</strong><span>1.8 T METAL</span>
        </div>
      </div>

      <div className="opening-reticle"><span /><span /><span /><span /><b>PATRIOT LOCK</b></div>
      <div className="opening-explosion">
        <div className="opening-explosion-core" /><div className="opening-explosion-ring" />
        {debris.map((piece, index) => (
          <i key={index} style={{ '--dx': `${piece.x}px`, '--dy': `${piece.y}px`, '--delay': `${piece.delay}ms` } as React.CSSProperties} />
        ))}
      </div>
      <div className="opening-value-total">
        <small>TOTAL CONSUMED</small>
        <strong>18 M $</strong>
        <span>5 T MÉTAL</span>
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
