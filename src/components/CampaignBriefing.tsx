import React from 'react';
import type { CampaignMission } from '../game/campaign';
import { MusicControls } from './MusicControls';

interface CampaignBriefingProps {
  mission: CampaignMission;
  onStart: () => void;
  onBack: () => void;
}

export const CampaignBriefing: React.FC<CampaignBriefingProps> = ({ mission, onStart, onBack }) => (
  <main className="campaign-briefing">
    <MusicControls showTrack className="absolute right-4 top-4 z-30 border border-primary/30 bg-black/75 p-1 shadow-lg" />
    <div className="campaign-briefing-grid" />
    <section className="campaign-briefing-card">
      <header>
        <span>ROOKIE CAMPAIGN // MISSION {String(mission.number).padStart(2, '0')}</span>
        <b>TRAINING CLEARANCE</b>
      </header>
      <div className="campaign-briefing-title">
        <small>{mission.subtitle}</small>
        <h1>{mission.name}</h1>
        <p>{mission.lesson}</p>
      </div>
      <div className="campaign-briefing-body">
        <article>
          <span>SITUATION</span>
          <p>{mission.briefing}</p>
        </article>
        <article className="is-objective">
          <span>OBJECTIF UNIQUE</span>
          <strong>{mission.objective}</strong>
        </article>
        <ol>
          {mission.briefingPoints.map((point, index) => (
            <li key={point}><b>{index + 1}</b><span>{point}</span></li>
          ))}
        </ol>
      </div>
      <footer>
        <button onClick={onBack}>← RETOUR AU MENU</button>
        <button className="is-primary" onClick={onStart}>ENTRER SUR LE TERRAIN →</button>
      </footer>
    </section>
  </main>
);
