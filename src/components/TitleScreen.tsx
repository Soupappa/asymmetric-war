import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Scenario } from '../game/scenarios';
import { CAMPAIGN_MISSIONS, type CampaignMissionId } from '../game/campaign';
import { HeroBattlefieldCanvas } from './HeroBattlefieldCanvas';
import { MusicControls } from './MusicControls';

interface TitleScreenProps {
  scenarios: Scenario[];
  completedCampaignMissions: CampaignMissionId[];
  onStartCampaign: (missionId: CampaignMissionId) => void;
  onStartSkirmish: () => void;
  onStartScenario: (scenarioId: string) => void;
}

const PixelCrest: React.FC = () => (
  <div className="title-crest" aria-label="Blason de la Coalition et du Régime">
    <div className="title-crest-aura" />
    <img
      className="title-crest-emblem"
      src="/asymmetric-crest-motto-v1.png"
      alt="Blason Hand Free versus Resilience"
    />
    <span className="title-crest-spark title-crest-spark-one" />
    <span className="title-crest-spark title-crest-spark-two" />
    <span className="title-crest-spark title-crest-spark-three" />
  </div>
);

const MISSILE_COST = 300_000;
const PATRIOT_COST = 2_000_000;
const DRONE_COST = 20_000;
const DRONE_INTERCEPT_COST = 250_000;
const STANDING_BURN_PER_MS = 12_000;
const TITLE_CYCLE_MS = 3_800;
const DRONE_CYCLE_MS = 400;
const MISSILES_PER_WAVE = 12;
const PATRIOTS_PER_MISSILE = 3;
const DRONES_PER_COLUMN = 20;
const DRONES_INTERCEPTED_PER_COLUMN = 18;

const formatWarCost = (value: number) => `$ ${Intl.NumberFormat('en', {
  notation: 'compact',
  maximumFractionDigits: value >= 1_000_000_000 ? 2 : 1,
}).format(value)}`;

const TitleCostLedger: React.FC = () => {
  const startedAt = useRef<number>();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    startedAt.current = performance.now();
    const timer = window.setInterval(() => setElapsed(performance.now() - (startedAt.current ?? performance.now())), 80);
    return () => window.clearInterval(timer);
  }, []);

  const ledger = useMemo(() => {
    const missileWaves = Math.floor(elapsed / TITLE_CYCLE_MS) + 1;
    const missiles = missileWaves * MISSILES_PER_WAVE;
    const completedCycles = Math.floor(elapsed / TITLE_CYCLE_MS);
    const cycleTime = elapsed % TITLE_CYCLE_MS;
    const patriotWaves = completedCycles + (cycleTime >= TITLE_CYCLE_MS * .24 ? 1 : 0);
    const patriots = patriotWaves * MISSILES_PER_WAVE * PATRIOTS_PER_MISSILE;
    const droneColumns = Math.floor(elapsed / DRONE_CYCLE_MS) + 1;
    const drones = droneColumns * DRONES_PER_COLUMN;
    const interceptedColumns = Math.max(0, Math.floor((elapsed - 240) / DRONE_CYCLE_MS) + 1);
    const dronesEliminated = Math.min(drones, interceptedColumns * DRONES_INTERCEPTED_PER_COLUMN);
    const standingBurn = elapsed * STANDING_BURN_PER_MS;
    const missileCommitted = missiles * MISSILE_COST;
    const droneCommitted = drones * DRONE_COST;
    const patriotCommitted = patriots * PATRIOT_COST;
    const droneInterceptCommitted = dronesEliminated * DRONE_INTERCEPT_COST;
    const regime = missileCommitted + droneCommitted + standingBurn * .42;
    const coalition = patriotCommitted + droneInterceptCommitted + standingBurn * .58;

    return {
      missiles,
      patriots,
      drones,
      dronesEliminated,
      missileCommitted,
      droneCommitted,
      patriotCommitted,
      droneInterceptCommitted,
      regime,
      coalition,
      total: regime + coalition,
    };
  }, [elapsed]);

  return (
    <aside className="title-cost-ledger" aria-label="Live cost of escalation" aria-live="off">
      <header><span>THE COST OF ALL THIS WASTE</span></header>
      <div className="title-cost-grid">
        <section className="title-cost-faction is-coalition">
          <header><span>COALITION</span><b>{formatWarCost(ledger.coalition)}</b></header>
          <div><small>PATRIOTS</small><strong>{formatWarCost(ledger.patriotCommitted)}</strong></div>
          <div><small>DRONE INTERCEPTS</small><strong>{formatWarCost(ledger.droneInterceptCommitted)}</strong></div>
        </section>
        <section className="title-cost-total">
          <span>TOTAL CONSUMED</span>
          <strong>{formatWarCost(ledger.total)}</strong>
          <small>ZERO GROUND GAINED</small>
        </section>
        <section className="title-cost-faction is-regime">
          <header><span>REGIME</span><b>{formatWarCost(ledger.regime)}</b></header>
          <div><small>MISSILES</small><strong>{formatWarCost(ledger.missileCommitted)}</strong></div>
          <div><small>DRONES</small><strong>{formatWarCost(ledger.droneCommitted)}</strong></div>
        </section>
      </div>
    </aside>
  );
};

export const TitleScreen: React.FC<TitleScreenProps> = ({
  scenarios,
  completedCampaignMissions,
  onStartCampaign,
  onStartSkirmish,
  onStartScenario,
}) => {
  const [showCampaign, setShowCampaign] = useState(false);
  const [showScenarios, setShowScenarios] = useState(false);
  const playableScenarios = useMemo(() => scenarios.filter((scenario) => scenario.id !== 'default_skirmish'), [scenarios]);

  return (
    <main className="title-screen">
      <MusicControls showTrack className="fixed right-4 top-12 z-20 border border-primary/30 bg-black/75 p-1 shadow-lg" />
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
        <div className="title-menu-block">
          <header className="title-heading">
            <h1 id="game-title"><span>ASYMMETRIC</span><strong>WARS</strong></h1>
            <p>DIFFERENT GOALS — SAME WASTE</p>
          </header>
          <nav className="title-modes" aria-label="Modes de jeu">
          <button
            className={`title-mode title-mode-rookie ${showCampaign ? 'is-open' : ''}`}
            onClick={() => {
              setShowCampaign((open) => !open);
              setShowScenarios(false);
            }}
          >
            <span className="title-mode-index">01</span>
            <span className="title-mode-copy"><b>ROOKIE CAMPAIGN</b><small>Cinq missions · difficulté progressive</small></span>
            <span className="title-mode-arrow">{showCampaign ? '×' : '▶'}</span>
          </button>
          <button className="title-mode title-mode-skirmish" onClick={onStartSkirmish}>
            <span className="title-mode-index">02</span>
            <span className="title-mode-copy"><b>ESCARMOUCHE</b><small>Full command · standard balance</small></span>
            <span className="title-mode-arrow">▶</span>
          </button>
          <button className={`title-mode title-mode-scenarios ${showScenarios ? 'is-open' : ''}`} onClick={() => {
            setShowScenarios((open) => !open);
            setShowCampaign(false);
          }}>
            <span className="title-mode-index">03</span>
            <span className="title-mode-copy"><b>SCÉNARIOS</b><small>Preset crises · acquired war machines</small></span>
            <span className="title-mode-arrow">{showScenarios ? '×' : '+'}</span>
          </button>
          </nav>
          <div className={`title-scenario-drawer title-campaign-drawer ${showCampaign ? 'is-open' : ''}`} aria-hidden={!showCampaign}>
          <div className="title-scenario-header"><span>ROOKIE TRAINING</span><small>{completedCampaignMissions.length.toString().padStart(2, '0')} / {CAMPAIGN_MISSIONS.length.toString().padStart(2, '0')} COMPLETE</small></div>
          <div className="title-scenario-list">
            {CAMPAIGN_MISSIONS.map((mission, index) => {
              const unlocked = index === 0 || completedCampaignMissions.includes(CAMPAIGN_MISSIONS[index - 1].id);
              const complete = completedCampaignMissions.includes(mission.id);
              return (
                <button
                  key={mission.id}
                  onClick={() => unlocked && onStartCampaign(mission.id)}
                  disabled={!unlocked}
                  tabIndex={showCampaign ? 0 : -1}
                  className={complete ? 'is-complete' : ''}
                >
                  <span className="title-scenario-icon">{unlocked ? (complete ? '✓' : mission.number) : '🔒'}</span>
                  <span className="title-scenario-copy"><b>{mission.name}</b><small>{mission.subtitle} — {mission.objective}</small></span>
                  <span className={`title-scenario-difficulty ${complete ? 'is-easy' : ''}`}>{complete ? 'DONE' : unlocked ? 'ROOKIE' : 'LOCKED'}</span>
                  <i>{String(mission.number).padStart(2, '0')}</i>
                </button>
              );
            })}
          </div>
          </div>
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
        </div>
        <TitleCostLedger />
        <footer className="title-footer"><span>AN EDUCATIONAL OBJECT ABOUT ESCALATION</span><span>BUILD // SPEND // BALANCE // REPEAT</span></footer>
      </section>
    </main>
  );
};
