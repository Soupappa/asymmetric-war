import React, { useEffect, useRef, useState } from 'react';
import { sounds } from '../lib/soundUtils';

interface Dialogue {
  char: 'president' | 'ayatollah';
  text: string;
}

const dialogues: Dialogue[] = [
  { char: 'president', text: "Listen, we've got the best missiles. Huge missiles. Everyone says so. You're making a big mistake." },
  { char: 'ayatollah', text: "Your 'huge missiles' are but playthings compared to the resilience of our holy soil. We are an ocean, you are but a bucket." },
  { char: 'president', text: "A bucket? A bucket? I'm gonna fill that ocean with freedom. Total freedom. Fast. Very fast." },
  { char: 'ayatollah', text: "Then let the iron rain begin. Our hydra has many heads, and each fire you light only makes us stronger." },
  { char: 'president', text: "Sad! We’ll see. We’ll see. Launching now. It’s gonna be beautiful." },
];

type IntroPhase = 'flight' | 'lock' | 'intercept' | 'detonation' | 'zoomout';

const debris = Array.from({ length: 28 }, (_, index) => ({
  x: Math.round(Math.cos(index * 2.399) * (72 + (index % 5) * 18)),
  y: Math.round(Math.sin(index * 2.399) * (62 + (index % 7) * 14)),
  delay: (index % 6) * 18,
}));

const MissileSequence: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [phase, setPhase] = useState<IntroPhase>('flight');
  const completed = useRef(false);

  const finish = () => {
    if (completed.current) return;
    completed.current = true;
    onComplete();
  };

  useEffect(() => {
    sounds.play('launch_missile');
    const timers = [
      window.setTimeout(() => { setPhase('lock'); sounds.play('radar'); }, 1650),
      window.setTimeout(() => { setPhase('intercept'); sounds.play('launch_strike'); }, 2750),
      window.setTimeout(() => { setPhase('detonation'); sounds.play('triple_boom'); }, 3850),
      window.setTimeout(() => setPhase('zoomout'), 4680),
      window.setTimeout(finish, 6550),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, []);

  return (
    <div className={`intro-cinematic intro-phase-${phase}`}>
      <div className="intro-noise" />
      <div className="intro-sky">
        {Array.from({ length: 34 }, (_, index) => (
          <i key={index} style={{
            '--star': index,
            '--sx': `${(index * 37 + 11) % 97}%`,
            '--sy': `${(index * 61 + 7) % 89}%`,
          } as React.CSSProperties} />
        ))}
      </div>
      <div className="intro-ground-grid" />
      <div className="intro-flight-camera">
        <div className="intro-speed-lines">
          {Array.from({ length: 18 }, (_, index) => (
            <i key={index} style={{
              '--line': index,
              '--lx': `${2 + (index % 4) * 6}%`,
              '--lo': 0.16 + (index % 5) * 0.1,
            } as React.CSSProperties} />
          ))}
        </div>
        <div className="intro-missile-shadow" />
        <div className="intro-missile" aria-label="Missile pixelisé en vol">
          <span className="intro-missile-nose" /><span className="intro-missile-body" /><span className="intro-missile-band" />
          <span className="intro-missile-fin intro-missile-fin-top" /><span className="intro-missile-fin intro-missile-fin-bottom" />
          <span className="intro-missile-flame" /><span className="intro-missile-smoke" />
        </div>
        <div className="intro-lock-reticle"><span /><span /><span /><span /><b>LOCK</b></div>
        <div className="intro-patriot">
          <span className="intro-patriot-nose" /><span className="intro-patriot-body" /><span className="intro-patriot-fin" /><span className="intro-patriot-flame" />
        </div>
      </div>
      <div className="intro-explosion">
        <div className="intro-explosion-core" /><div className="intro-explosion-ring" />
        {debris.map((piece, index) => (
          <i key={index} style={{ '--dx': `${piece.x}px`, '--dy': `${piece.y}px`, '--delay': `${piece.delay}ms` } as React.CSSProperties} />
        ))}
      </div>
      <div className="intro-warboard" aria-hidden="true">
        <div className="intro-board-top"><span>ASYMMETRIC WARS</span><i>THEATER LIVE</i><b>● REC</b></div>
        <div className="intro-board-body">
          <div className="intro-board-column is-blue"><span /><span /><span /><span /><span /></div>
          <div className="intro-board-center">
            <div className="intro-board-map">
              {Array.from({ length: 15 }, (_, index) => <i key={index} />)}
              <b className="intro-board-blast">✦</b>
            </div>
            <div className="intro-board-ledger"><strong>THE COST OF NOTHING</strong><span>$ 00,000,000,000</span></div>
          </div>
          <div className="intro-board-column is-red"><span /><span /><span /><span /><span /></div>
        </div>
      </div>
      <div className="intro-caption">
        <span>{phase === 'flight' && 'INBOUND // MACH 6'}</span>
        <span>{phase === 'lock' && 'PATRIOT ACQUISITION'}</span>
        <span>{phase === 'intercept' && 'COUNTERMEASURE COMMITTED'}</span>
        <span>{phase === 'detonation' && 'ONE MISSILE LESS. $3,000,000 MORE.'}</span>
        <span>{phase === 'zoomout' && 'WELCOME TO THE BALANCE SHEET.'}</span>
      </div>
      <button className="intro-skip" onClick={finish}>SKIP // ENTER THEATER</button>
    </div>
  );
};

const LeadersSequence: React.FC<{ onLaunch: () => void }> = ({ onLaunch }) => {
  const [index, setIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const typingTimer = useRef<number | null>(null);
  const current = dialogues[index];

  useEffect(() => {
    let cursor = 0;
    setDisplayedText('');
    setIsTyping(true);
    sounds.play('click');
    typingTimer.current = window.setInterval(() => {
      cursor += 1;
      setDisplayedText(current.text.slice(0, cursor));
      if (cursor >= current.text.length) {
        if (typingTimer.current !== null) window.clearInterval(typingTimer.current);
        typingTimer.current = null;
        setIsTyping(false);
      }
    }, 28);
    return () => {
      if (typingTimer.current !== null) window.clearInterval(typingTimer.current);
      typingTimer.current = null;
    };
  }, [index, current.text]);

  const advance = () => {
    if (isTyping) {
      if (typingTimer.current !== null) window.clearInterval(typingTimer.current);
      typingTimer.current = null;
      setDisplayedText(current.text);
      setIsTyping(false);
      return;
    }
    if (index < dialogues.length - 1) {
      setIndex((value) => value + 1);
      return;
    }
    sounds.play('launch');
    onLaunch();
  };

  return (
    <div className="leaders-intro">
      <div className="leaders-grid" />
      <section className="leaders-stage">
        <header className="leaders-header">
          <span>FINAL EXCHANGE // OPEN CHANNEL</span>
          <b>{String(index + 1).padStart(2, '0')} / {String(dialogues.length).padStart(2, '0')}</b>
        </header>
        <div className="leaders-portraits">
          <article className={`leader-card is-coalition ${current.char === 'president' ? 'is-speaking' : ''}`}>
            <div className="leader-image"><img src="/president.png" alt="The Commander" /></div>
            <div className="leader-id"><span>COALITION</span><strong>THE COMMANDER</strong><small>STRATEGIC CONFIDENCE: ABSOLUTE</small></div>
          </article>
          <div className="leaders-vs"><i /><span>VS</span><i /></div>
          <article className={`leader-card is-regime ${current.char === 'ayatollah' ? 'is-speaking' : ''}`}>
            <div className="leader-image"><img src="/ayatollah.png" alt="The Supreme" /></div>
            <div className="leader-id"><span>REGIME</span><strong>THE SUPREME</strong><small>STRATEGIC PATIENCE: INFINITE</small></div>
          </article>
        </div>
        <button className={`leaders-dialogue is-${current.char}`} onClick={advance}>
          <span className="leaders-speaker">{current.char === 'president' ? 'THE COMMANDER' : 'THE SUPREME'}</span>
          <span className="leaders-copy">{displayedText}{isTyping && <i>_</i>}</span>
          <span className="leaders-prompt">
            {isTyping ? '[ COMPLETE TRANSMISSION ]' : index === dialogues.length - 1 ? '[ AUTHORIZE LAUNCH ]' : '[ NEXT TRANSMISSION ]'}
          </span>
        </button>
        <div className="leaders-progress">
          {dialogues.map((_, step) => <i key={step} className={step <= index ? 'is-active' : ''} />)}
        </div>
      </section>
      <button className="leaders-skip" onClick={onLaunch}>SKIP BRIEFING // WATCH LAUNCH</button>
    </div>
  );
};

export const IntroSequence: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [act, setAct] = useState<'leaders' | 'missile'>('leaders');
  return act === 'leaders'
    ? <LeadersSequence onLaunch={() => setAct('missile')} />
    : <MissileSequence onComplete={onComplete} />;
};
