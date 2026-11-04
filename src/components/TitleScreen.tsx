import React, { useMemo, useState } from 'react';
import type { Scenario } from '../game/scenarios';
import { HeroBattlefieldCanvas } from './HeroBattlefieldCanvas';

interface TitleScreenProps {
  scenarios: Scenario[];
  onStartSkirmish: () => void;
  onStartScenario: (scenarioId: string) => void;
}

const PixelCrest: React.FC = () => (
  <div className="title-crest" aria-label="Blason de la Coalition et du Régime">
    <div className="title-crest-aura" />
    <img src="/asymmetric-crest-v3.png" alt="" />
    <span className="title-crest-spark title-crest-spark-one" />
    <span className="title-crest-spark title-crest-spark-two" />
    <span className="title-crest-spark title-crest-spark-three" />
    <span className="title-crest-ribbon">MUTUAL · ESCALATION</span>
  </div>
);

export const TitleScreen: React.FC<TitleScreenProps> = ({ scenarios, onStartSkirmish, onStartScenario }) => {
  const [showScenarios, setShowScenarios] = useState(false);
  const playableScenarios = useMemo(() => scenarios.filter((scenario) => scenario.id !== 'default_skirmish'), [scenarios]);

  return (
    <main className="title-screen">
      <HeroBattlefieldCanvas mode="title" />
      <figure className="title-doll title-doll-coalition">
        <div className="title-doll-portrait">
          <img src="/commander-doll.png" alt="The Commander" />
          <div className="title-doll-fx title-doll-lightning" aria-hidden="true">
            <span><i /><i /><i /></span>
            <span><i /><i /><i /></span>
            <span><i /><i /><i /></span>
          </div>
        </div>
        <figcaption><span>COALITION</span><b>THE COMMANDER</b></figcaption>
      </figure>
      <figure className="title-doll title-doll-regime">
        <div className="title-doll-portrait">
          <img src="/supreme-doll.png" alt="The Supreme" />
          <div className="title-doll-fx title-doll-fire" aria-hidden="true">
            <span /><span /><span /><span /><span /><span /><span />
          </div>
        </div>
        <figcaption><span>REGIME</span><b>THE SUPREME</b></figcaption>
      </figure>
      <section className="title-stage" aria-labelledby="game-title">
        <div className="title-kicker"><span>GRAND STRATEGY SIMULATION</span><b>V15</b></div>
        <PixelCrest />
        <header className="title-heading">
          <h1 id="game-title"><span>ASYMMETRIC</span><strong>WARS</strong></h1>
          <p>TWO MACHINES. NO MEASURE. NO WINNERS.</p>
        </header>
        <nav className="title-modes" aria-label="Modes de jeu">
          <button className="title-mode title-mode-rookie" disabled title="La campagne guidée arrive lors de la prochaine passe">
            <span className="title-mode-index">01</span>
            <span className="title-mode-copy"><b>ROOKIE CAMPAIGN</b><small>Guided escalation · coming next</small></span>
            <span className="title-mode-state">SOON</span>
          </button>
          <button className="title-mode title-mode-skirmish" onClick={onStartSkirmish}>
            <span className="title-mode-index">02</span>
            <span className="title-mode-copy"><b>ESCARMOUCHE</b><small>Full command · standard balance</small></span>
            <span className="title-mode-arrow">▶</span>
          </button>
          <button className={`title-mode title-mode-scenarios ${showScenarios ? 'is-open' : ''}`} onClick={() => setShowScenarios((open) => !open)}>
            <span className="title-mode-index">03</span>
            <span className="title-mode-copy"><b>SCÉNARIOS</b><small>Preset crises · acquired war machines</small></span>
            <span className="title-mode-arrow">{showScenarios ? '×' : '+'}</span>
          </button>
        </nav>
        <div className={`title-scenario-drawer ${showScenarios ? 'is-open' : ''}`} aria-hidden={!showScenarios}>
          <div className="title-scenario-header"><span>SELECT A CRISIS</span><small>{playableScenarios.length.toString().padStart(2, '0')} OPERATIONAL FILES</small></div>
          <div className="title-scenario-list">
            {playableScenarios.map((scenario, index) => (
              <button key={scenario.id} onClick={() => onStartScenario(scenario.id)} tabIndex={showScenarios ? 0 : -1}>
                <span className="title-scenario-icon">{scenario.icon}</span>
                <span className="title-scenario-copy"><b>{scenario.name}</b><small>{scenario.description}</small></span>
                <span className={`title-scenario-difficulty is-${scenario.difficulty.toLowerCase()}`}>{scenario.difficulty}</span>
                <i>{(index + 1).toString().padStart(2, '0')}</i>
              </button>
            ))}
          </div>
        </div>
        <footer className="title-footer"><span>AN EDUCATIONAL OBJECT ABOUT ESCALATION</span><span>BUILD // SPEND // BALANCE // REPEAT</span></footer>
      </section>
    </main>
  );
};
