import React, { useEffect, useRef, useState } from 'react';
import { sounds } from '../lib/soundUtils';
import { MusicControls } from './MusicControls';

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
      <MusicControls showTrack className="absolute right-4 top-4 z-30 border border-primary/30 bg-black/75 p-1 shadow-lg" />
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
      <button className="leaders-skip" onClick={onLaunch}>SKIP BRIEFING // ENTER THEATER</button>
    </div>
  );
};

export const IntroSequence: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  return <LeadersSequence onLaunch={onComplete} />;
};
