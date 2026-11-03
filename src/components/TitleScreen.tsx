import React, { useMemo, useState } from 'react';
import type { Scenario } from '../game/scenarios';

interface TitleScreenProps {
  scenarios: Scenario[];
  onStartSkirmish: () => void;
  onStartScenario: (scenarioId: string) => void;
}

const PixelCrest: React.FC = () => (
  <div className="title-crest" aria-label="Blason de la Coalition et du Régime">
    <div className="title-crest-aura" />
    <span className="title-crest-wing title-crest-wing-left"><i /><i /><i /><i /></span>
    <span className="title-crest-wing title-crest-wing-right"><i /><i /><i /><i /></span>
    <span className="title-crest-crown"><i /><i /><i /></span>
    <svg viewBox="0 0 256 276" role="img" aria-hidden="true" shapeRendering="crispEdges">
      <defs>
        <clipPath id="crest-shield">
          <path d="M24 16H232V154C232 211 188 247 128 268C68 247 24 211 24 154Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#crest-shield)">
        <rect width="128" height="276" fill="#07172a" />
        <rect x="128" width="128" height="276" fill="#260b0b" />
        <path d="M0 236L150 0H190L36 276H0Z" fill="#0d4e82" opacity=".7" />
        <path d="M94 276L256 18V102L146 276Z" fill="#791818" opacity=".75" />
        <g fill="#54b7ff">
          <rect x="47" y="64" width="40" height="8" /><rect x="39" y="72" width="56" height="8" />
          <rect x="55" y="80" width="24" height="24" /><rect x="63" y="48" width="8" height="72" />
          <rect x="31" y="88" width="72" height="8" /><rect x="47" y="104" width="40" height="8" />
          <rect x="55" y="120" width="24" height="8" /><rect x="31" y="56" width="8" height="8" />
          <rect x="95" y="56" width="8" height="8" /><rect x="31" y="112" width="8" height="8" />
          <rect x="95" y="112" width="8" height="8" />
        </g>
        <g fill="#cceaff">
          <rect x="61" y="64" width="12" height="32" /><rect x="47" y="84" width="40" height="4" />
          <rect x="59" y="100" width="16" height="8" />
        </g>
        <g fill="#ff4b3e">
          <rect x="168" y="45" width="16" height="16" /><rect x="152" y="61" width="48" height="16" />
          <rect x="144" y="77" width="16" height="48" /><rect x="192" y="77" width="16" height="48" />
          <rect x="160" y="93" width="40" height="16" /><rect x="168" y="109" width="24" height="40" />
          <rect x="152" y="133" width="16" height="16" /><rect x="192" y="133" width="16" height="16" />
          <rect x="144" y="149" width="16" height="24" /><rect x="200" y="149" width="16" height="24" />
        </g>
        <g fill="#ffb09f">
          <rect x="160" y="69" width="8" height="16" /><rect x="184" y="69" width="8" height="16" />
          <rect x="168" y="85" width="16" height="8" /><rect x="176" y="109" width="8" height="24" />
        </g>
        <g opacity=".9">
          <rect x="52" y="176" width="52" height="8" fill="#54b7ff" /><rect x="44" y="184" width="68" height="8" fill="#287aba" />
          <rect x="60" y="192" width="36" height="8" fill="#54b7ff" /><rect x="152" y="176" width="52" height="8" fill="#ff4b3e" />
          <rect x="144" y="184" width="68" height="8" fill="#8f1d1d" /><rect x="160" y="192" width="36" height="8" fill="#ff4b3e" />
        </g>
      </g>
      <path d="M24 16H232V154C232 211 188 247 128 268C68 247 24 211 24 154Z" fill="none" stroke="#d6b956" strokeWidth="8" />
      <path d="M36 30H220V153C220 202 183 232 128 253C73 232 36 202 36 153Z" fill="none" stroke="#5c4d20" strokeWidth="4" />
      <path d="M128 20V250" stroke="#d6b956" strokeWidth="4" strokeDasharray="8 8" />
      <rect x="8" y="8" width="24" height="24" fill="#d6b956" /><rect x="224" y="8" width="24" height="24" fill="#d6b956" />
      <rect x="116" width="24" height="24" fill="#f2d66f" />
    </svg>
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
      <div className="title-terrain"><span /><i /><b /></div>
      <div className="title-grid" />
      <figure className="title-doll title-doll-coalition">
        <div><img src="/president.png" alt="The Commander" /></div>
        <figcaption><span>COALITION</span><b>THE COMMANDER</b></figcaption>
      </figure>
      <figure className="title-doll title-doll-regime">
        <div><img src="/ayatollah.png" alt="The Supreme" /></div>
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
