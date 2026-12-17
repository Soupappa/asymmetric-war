import React from 'react';
import type { CampaignMission, CampaignOutcome } from '../game/campaign';

interface CampaignCoachProps {
  mission: CampaignMission;
  step: number;
  outcome: CampaignOutcome;
  summary?: string;
  detail?: string;
  onRetry: () => void;
  onNext: () => void;
  onMenu: () => void;
  hasNext: boolean;
}

export const CampaignCoach: React.FC<CampaignCoachProps> = ({
  mission,
  step,
  outcome,
  summary,
  detail,
  onRetry,
  onNext,
  onMenu,
  hasNext,
}) => {
  const current = mission.steps[Math.min(step, mission.steps.length - 1)];

  if (outcome) {
    return (
      <div className={`campaign-result is-${outcome}`} role="dialog" aria-modal="true">
        <section>
          <span>MISSION {String(mission.number).padStart(2, '0')} // {outcome === 'success' ? 'ACCOMPLIE' : 'À REJOUER'}</span>
          <h2>{outcome === 'success' ? 'LEÇON ACQUISE' : 'ON REPREND CALMEMENT'}</h2>
          <p>{summary}</p>
          {outcome === 'success' && <blockquote>{mission.lesson}</blockquote>}
          <div>
            <button onClick={onMenu}>MENU</button>
            <button onClick={onRetry}>REJOUER</button>
            {outcome === 'success' && hasNext && <button className="is-primary" onClick={onNext}>MISSION SUIVANTE →</button>}
          </div>
        </section>
      </div>
    );
  }

  return (
    <aside className="campaign-coach" aria-live="polite">
      <header>
        <span>ROOKIE {String(mission.number).padStart(2, '0')} // {mission.name}</span>
        <b>{step + 1}/{mission.steps.length}</b>
      </header>
      <div className="campaign-coach-progress">
        {mission.steps.map((_, index) => <i key={index} className={index <= step ? 'is-active' : ''} />)}
      </div>
      <h2>{current.title}</h2>
      <p>{current.instruction}</p>
      {detail && <div className="campaign-coach-metric">{detail}</div>}
      <details>
        <summary>POURQUOI ?</summary>
        <p>{current.explanation}</p>
      </details>
      <strong>{current.cue}</strong>
    </aside>
  );
};
