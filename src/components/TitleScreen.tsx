import React, { useEffect, useMemo, useRef, useState } from 'react';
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

const MISSILE_COST = 95_000_000;
const PATRIOT_COST = 240_000_000;
const DRONE_COST = 8_500_000;
const DRONE_INTERCEPT_COST = 22_000_000;
const STANDING_BURN_PER_MS = 18_000;
const TITLE_CYCLE_MS = 6_800;
const DRONE_CYCLE_MS = 520;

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
    const missiles = Math.floor(elapsed / TITLE_CYCLE_MS) + 1;
    const completedCycles = Math.floor(elapsed / TITLE_CYCLE_MS);
    const cycleTime = elapsed % TITLE_CYCLE_MS;
    const patriotWaves = completedCycles + (cycleTime >= TITLE_CYCLE_MS * .24 ? 1 : 0);
    const patriots = patriotWaves * 3;
    const drones = Math.floor(elapsed / DRONE_CYCLE_MS) + 1;
    const dronesEliminated = Math.min(drones, Math.max(0, Math.floor((elapsed - 300) / DRONE_CYCLE_MS) + 1));
    const standingBurn = elapsed * STANDING_BURN_PER_MS;
    const regime = missiles * MISSILE_COST + drones * DRONE_COST + standingBurn * .42;
    const coalition = patriots * PATRIOT_COST + dronesEliminated * DRONE_INTERCEPT_COST + standingBurn * .58;
    const patriotThreshold = TITLE_CYCLE_MS * .24;
    const lastPatriotAt = cycleTime >= patriotThreshold
      ? completedCycles * TITLE_CYCLE_MS + patriotThreshold
      : completedCycles > 0
        ? (completedCycles - 1) * TITLE_CYCLE_MS + patriotThreshold
        : null;

    const eventCandidates = [
      { at: Math.floor(elapsed / DRONE_CYCLE_MS) * DRONE_CYCLE_MS, label: 'DRONE COLUMN LAUNCHED', amount: DRONE_COST, tone: 'regime' },
      ...(elapsed >= 300 ? [{ at: Math.floor((elapsed - 300) / DRONE_CYCLE_MS) * DRONE_CYCLE_MS + 300, label: 'DRONE ELIMINATED', amount: DRONE_INTERCEPT_COST, tone: 'coalition' }] : []),
      { at: Math.floor(elapsed / TITLE_CYCLE_MS) * TITLE_CYCLE_MS, label: 'BALLISTIC MISSILE COMMITTED', amount: MISSILE_COST, tone: 'regime' },
      ...(lastPatriotAt === null ? [] : [{ at: lastPatriotAt, label: 'PATRIOT SALVO ×3', amount: PATRIOT_COST * 3, tone: 'coalition' }]),
    ];
    const latest = eventCandidates.sort((a, b) => b.at - a.at)[0];

    return {
      missiles,
      patriots,
      drones,
      dronesEliminated,
      regime,
      coalition,
      total: regime + coalition,
      metal: missiles * 22 + patriots * 42 + drones * .7 + dronesEliminated * .25,
      latest,
    };
  }, [elapsed]);

  return (
    <aside className="title-cost-ledger" aria-label="Live cost of escalation" aria-live="off">
      <header><span>THE COST OF NOTHING // LIVE</span><b>+ $18M / SEC LOGISTICS</b></header>
      <div className="title-cost-grid">
        <section className="title-cost-total">
          <span>TOTAL CONSUMED</span>
          <strong>{formatWarCost(ledger.total)}</strong>
          <small><i>C {formatWarCost(ledger.coalition)}</i><i>R {formatWarCost(ledger.regime)}</i></small>
        </section>
        <div className="title-cost-assets">
          <span><small>MISSILE</small><b>{formatWarCost(MISSILE_COST)}</b><i>×{ledger.missiles}</i></span>
          <span><small>PATRIOT</small><b>{formatWarCost(PATRIOT_COST)}</b><i>×{ledger.patriots}</i></span>
          <span><small>DRONES</small><b>{formatWarCost(DRONE_COST)}</b><i>×{ledger.drones}</i></span>
          <span><small>DRONE KILL</small><b>{formatWarCost(DRONE_INTERCEPT_COST)}</b><i>×{ledger.dronesEliminated}</i></span>
        </div>
        <output className={`title-cost-event is-${ledger.latest.tone}`}>
          <small>LATEST WASTE</small>
          <b>+ {formatWarCost(ledger.latest.amount)}</b>
          <span>{ledger.latest.label}</span>
          <i>{ledger.metal.toFixed(1)} T METAL</i>
        </output>
      </div>
    </aside>
  );
};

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
        <TitleCostLedger />
        <footer className="title-footer"><span>AN EDUCATIONAL OBJECT ABOUT ESCALATION</span><span>BUILD // SPEND // BALANCE // REPEAT</span></footer>
      </section>
    </main>
  );
};
