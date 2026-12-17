import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { GameState, PlayerRole, UpgradeDef } from '../game/types';
import { cloneBalance, mergeBalance, type BalanceConfig } from '../game/balance';
import {
  createInitialState, gameTick, canAffordUpgrade, startResearch,
  buyPatriot, buyMinigun, buildRadar, buyStrike, buyFighter,
  launchStrikes, launchFighters, issueBonds, publicTax, activateScan,
  activateFearBusiness,
  regimeBuildBase, buryBase, buryBaseByLevel, buyDrones, buyMissiles, regimeLaunchDrones, regimeLaunchMissiles,
  oilShipping, deployKamikazeMine, radarLockdown,
} from '../game/engine';
import { getUpgrades, getUpgradeCost, getMaxUnlockedTier } from '../game/upgrades';
import { loadMergedBalance, saveBalanceToStorage } from '../game/balanceStorage';
import BalancePanel from './BalancePanel';
import Battlefield, { BattlefieldHandle } from './Battlefield';
import { sounds } from '../lib/soundUtils';
import { music } from '../lib/musicManager';
import { loadScenarios, getDefaultConfig, Scenario } from '../game/scenarios';
import { IntroSequence } from './IntroSequence';
import { OpeningSequence } from './OpeningSequence';
import { TutorialOverlay } from './TutorialOverlay';
import { getCoalitionIndustrialProfile, getNextMilestone, getRegimeIndustrialProfile } from '../game/industrial';
import { TitleScreen } from './TitleScreen';
import { MusicControls } from './MusicControls';
import {
  CAMPAIGN_MISSIONS,
  evaluateCampaignProgress,
  getCampaignMission,
  isCampaignActionAvailable,
  isCampaignUpgradeAllowed,
  prepareCampaignState,
  type CampaignAction,
  type CampaignMissionId,
} from '../game/campaign';
import { CampaignBriefing } from './CampaignBriefing';
import { CampaignCoach } from './CampaignCoach';

const formatCompact = (value: number): string => Intl.NumberFormat('en', {
  notation: 'compact',
  maximumFractionDigits: 1,
}).format(Number.isFinite(value) ? value : 0);

const formatUsd = (value: number): string => `$${formatCompact(value)}`;

const Stat: React.FC<{ label: string; value: string | number; color?: string; small?: boolean }> = ({ label, value, color, small }) => (
  <div className="flex flex-col gap-0.5">
    <span className="stat-label">{label}</span>
    <span className={`${small ? 'text-xs font-semibold' : 'stat-value'} ${color ?? ''}`}>{typeof value === 'number' ? Math.round(value).toLocaleString() : value}</span>
  </div>
);

const Bar: React.FC<{ value: number; max: number; color: string; label: string; showDerivative?: number }> = ({ value, max, color, label, showDerivative }) => (
  <div className="flex flex-col gap-1">
    <div className="flex justify-between">
      <span className="stat-label">{label}</span>
      <span className="stat-label">
        {Math.round(value)}/{max}
        {showDerivative !== undefined && (
          <span className={showDerivative >= 0 ? 'text-success' : 'text-danger'}> {showDerivative >= 0 ? '▲' : '▼'}{Math.abs(showDerivative).toFixed(2)}</span>
        )}
      </span>
    </div>
    <div className="h-2 rounded-sm bg-secondary overflow-hidden">
      <div className={`h-full rounded-sm transition-all duration-300 ${color}`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  </div>
);

const StockDisplay: React.FC<{ label: string; stock: number; producing: boolean; progress: number; time: number; side: 'coalition' | 'regime' }> = 
  ({ label, stock, producing, progress, time, side }) => {
  const isInstant = time <= 1;
  return (
    <div className="flex items-center gap-2 text-[10px]">
      <span className="w-16 truncate">{label}</span>
      <span className={`font-bold ${side === 'coalition' ? 'text-coalition' : 'text-regime'}`} title={Math.round(stock).toLocaleString()}>{formatCompact(stock)}</span>
      {producing && (
        <div className="flex-1 h-1.5 bg-secondary rounded overflow-hidden relative">
          <div className={`h-full ${side === 'coalition' ? 'bg-coalition' : 'bg-regime'} transition-all ${isInstant ? 'animate-pulse' : ''}`} 
            style={{ width: isInstant ? '100%' : `${(progress / time) * 100}%` }} />
        </div>
      )}
    </div>
  );
};



  const ResearchButton: React.FC<{
  upgradeId: string;
  state: GameState;
  balance: BalanceConfig;
  upgrades: UpgradeDef[];
  onResearch: (id: string) => void;
  side: 'coalition' | 'regime';
  disabled?: boolean;
  highlight?: boolean;
}> = ({ upgradeId, state, balance, upgrades, onResearch, side, disabled: externalDisabled, highlight }) => {
  const upgrade = upgrades.find((u) => u.id === upgradeId)!;
  const u = state.upgrades[upgradeId];
  const level = u?.level ?? 0;
  const cost = getUpgradeCost(upgrade, level);
  const affordable = canAffordUpgrade(state, balance, upgradeId);
  const maxed = level >= upgrade.maxLevel;
  const researching = u?.researching ?? false;
  const progress = researching ? (u.researchProgress / u.researchTarget) * 100 : 0;
  const maxTier = getMaxUnlockedTier(state.upgrades, upgrade.branch, balance);
  const locked = upgrade.tier > maxTier;

  const compactLevels = upgrade.maxLevel > 15;
  const dots = [];
  for (let i = 0; i < Math.min(upgrade.maxLevel, 15); i++) {
    dots.push(
      <span key={i} className={`text-[8px] leading-none ${i < level ? (side === 'coalition' ? 'text-coalition shadow-[0_0_5px_rgba(30,144,255,0.5)]' : 'text-regime shadow-[0_0_5px_rgba(255,69,0,0.5)]') : 'text-muted-foreground opacity-30 italic'}`}>
        {i < level ? '★' : '•'}
      </span>
    );
  }

  return (
    <button
      className={`relative overflow-hidden w-full transition-all border p-1 rounded-sm text-[10px] ${
        side === 'coalition' 
          ? (level > 0 ? 'bg-coalition/10 border-coalition/40' : 'bg-secondary/20 border-border/40')
          : (level > 0 ? 'bg-regime/10 border-regime/40' : 'bg-secondary/20 border-border/40')
      } ${(!affordable || maxed || researching || locked || externalDisabled) ? 'opacity-70 grayscale-[0.3]' : 'hover:border-primary/60 hover:translate-x-0.5'} ${highlight ? 'campaign-action-focus' : ''}`}
      disabled={!affordable || maxed || researching || locked || externalDisabled}
      onClick={() => onResearch(upgradeId)}
    >
      {researching && (
        <div className={`absolute inset-y-0 left-0 ${side === 'coalition' ? 'bg-coalition' : 'bg-regime'} opacity-20 transition-all duration-300`}
          style={{ width: `${progress}%` }} />
      )}
      <div className="relative flex flex-col gap-0.5">
        <div className="flex justify-between items-start gap-1">
          <div className="text-left font-display tracking-tight text-[10px] uppercase truncate flex-1">
            {locked && '🔒 '}{upgrade.name}
          </div>
          <div className="flex gap-0.5 items-center">
            {compactLevels ? (
              <span className={`font-mono ${side === 'coalition' ? 'text-coalition' : 'text-regime'}`}>
                LV {level}/{upgrade.maxLevel}
              </span>
            ) : dots}
          </div>
        </div>
        <div className="flex justify-between items-center gap-2">
          <div className="opacity-70 text-[9px] text-left leading-tight truncate-multiline max-h-[22px] overflow-hidden">{upgrade.description}</div>
          <div className="text-right whitespace-nowrap text-[10px] font-mono">
            {maxed ? <span className="text-muted-foreground">MAX</span>
              : researching ? <span className="animate-pulse">🔬 {u.researchTarget - u.researchProgress}t</span>
              : locked ? <span className="text-muted-foreground opacity-50">T{upgrade.tier}</span>
              : <span className={affordable ? (side === 'coalition' ? 'text-coalition' : 'text-regime') : 'text-muted-foreground'}>
                  {side === 'coalition' ? `+$${Math.round(cost).toLocaleString()}` : `◆${Math.round(cost).toLocaleString()}`}
                </span>}
          </div>
        </div>
        {compactLevels && !maxed && (
          <div className="mt-0.5 flex items-center gap-2 text-[8px] text-muted-foreground">
            <span>MILESTONE {getNextMilestone(level)}</span>
            <div className="h-1 flex-1 bg-secondary overflow-hidden rounded-full">
              <div
                className={side === 'coalition' ? 'h-full bg-coalition' : 'h-full bg-regime'}
                style={{ width: `${(level % 5) * 20}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </button>
  );
};

const Panel: React.FC<{ title: string; side?: 'coalition' | 'regime'; children: React.ReactNode; className?: string }> = ({ title, side, children, className }) => (
  <div className={`border rounded bg-card p-3 panel-glow ${side ? `faction-panel faction-panel-${side}` : ''} ${side === 'coalition' ? 'border-coalition/20' : side === 'regime' ? 'border-regime/20' : 'border-border'} ${className ?? ''}`}>
    <h3 className={`text-xs mb-3 ${side === 'coalition' ? 'text-coalition' : side === 'regime' ? 'text-regime' : 'text-primary'}`}>{title}</h3>
    {children}
  </div>
);

const AIPanelBadge: React.FC<{ side: 'coalition' | 'regime' }> = ({ side }) => (
  <div className={`absolute top-2 right-3 flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[9px] font-bold tracking-tighter animate-pulse z-10 ${
    side === 'coalition' ? 'bg-coalition/10 border-coalition/40 text-coalition shadow-[0_0_8px_rgba(30,144,255,0.3)]' : 'bg-regime/10 border-regime/40 text-regime shadow-[0_0_8px_rgba(255,69,0,0.3)]'
  }`}>
    <span className="w-1.5 h-1.5 rounded-full bg-current shadow-[0_0_5px_currentColor]" />
    <span>AI ACTIVE</span>
  </div>
);

const CombatFeed: React.FC<{ logs: GameState['combatLog'] }> = ({ logs }) => (
  <div className="space-y-1 h-full overflow-y-auto text-[10px] font-mono">
    {logs.slice(0, 20).map((log, i) => (
      <div key={i} className="space-y-0.5" style={{ opacity: 1 - i * 0.04 }}>
        <div className="flex gap-2">
          <span className="text-muted-foreground w-10">T{log.tick}</span>
          <span className="text-coalition">▲{log.dronesIntercepted}d {log.missilesIntercepted}m</span>
          <span className="text-regime">▼{log.droneImpacts}d {log.missileImpacts}m</span>
          {log.basesDestroyed > 0 && <span className="text-warning">💥−{log.basesDestroyed}b</span>}
        </div>
        {log.event && <div className={`pl-12 ${log.eventColor ?? 'text-warning'}`}>{log.event}</div>}
      </div>
    ))}
  </div>
);

const ActionBtn: React.FC<{ onClick: () => void; disabled?: boolean; side: 'coalition' | 'regime'; children: React.ReactNode; className?: string; title?: string }> =
  ({ onClick, disabled, side, children, className, title }) => (
  <button onClick={onClick} disabled={disabled} title={title}
    className={`${side === 'coalition' ? 'upgrade-btn-coalition' : 'upgrade-btn-regime'} text-center text-[10px] ${className ?? ''}`}>
    {children}
  </button>
);

const MicroBtn: React.FC<{
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  side: 'coalition' | 'regime';
  children: React.ReactNode;
  title: string;
  wide?: boolean;
  kind?: 'buy' | 'launch';
  className?: string;
}> = ({ onClick, disabled, active, side, children, title, wide, kind = 'buy', className }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={`stock-command stock-command-${kind} ${wide ? 'stock-command-wide' : ''} ${active ? 'is-active' : ''} ${side === 'coalition' ? 'stock-command-coalition' : 'stock-command-regime'} ${className ?? ''}`}
  >
    {children}
  </button>
);

const MetricChip: React.FC<{ label: string; value: React.ReactNode; tone?: string }> = ({ label, value, tone }) => (
  <div className="war-metric">
    <span>{label}</span>
    <strong className={tone ?? ''}>{value}</strong>
  </div>
);

export default function GameDashboard() {
  const [balance, setBalance] = useState<BalanceConfig | null>(null);
  const [state, setState] = useState<GameState | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  
  useEffect(() => {
    async function init() {
      const b = await loadMergedBalance();
      const s = await loadScenarios();
      setBalance(b);
      setState(createInitialState(b));
      setScenarios(s);
    }
    init();
  }, []);
  
  const [activeCoalitionDoctrine, setActiveCoalitionDoctrine] = useState<string>('SPIN DOCTOR');
  const [activeRegimeDoctrine, setActiveRegimeDoctrine] = useState<string>('INDOCRINATION');
  const upgrades = useMemo(() => balance ? getUpgrades(balance) : [], [balance]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const battlefieldRef = useRef<BattlefieldHandle>(null);

  const [announcements, setAnnouncements] = useState<{ id: number; text: string }[]>([]);
  const nextAnnId = useRef(0);
  const lastLogTick = useRef(-1);

  // V14 - Retro Experience & Scenarios States
  const [gameStarted, setGameStarted] = useState(false);
  const [showOpening, setShowOpening] = useState(true);
  const [showIntro, setShowIntro] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminInput, setAdminInput] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  const [activeMissionId, setActiveMissionId] = useState<CampaignMissionId | null>(null);
  const [completedCampaignMissions, setCompletedCampaignMissions] = useState<CampaignMissionId[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('asymmetric-war-campaign-complete') ?? '[]');
      return Array.isArray(saved)
        ? saved.filter((id): id is CampaignMissionId => CAMPAIGN_MISSIONS.some((mission) => mission.id === id))
        : [];
    } catch {
      return [];
    }
  });
  const [muted, setMuted] = useState(false);
  const activeMission = useMemo(() => getCampaignMission(activeMissionId), [activeMissionId]);

  useEffect(() => {
    void music.start();

    const unlockMusic = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && target.closest('[data-music-controls]')) return;
      void music.start();
      window.removeEventListener('pointerdown', unlockMusic);
      window.removeEventListener('keydown', unlockMusic);
    };

    window.addEventListener('pointerdown', unlockMusic);
    window.addEventListener('keydown', unlockMusic);
    return () => {
      window.removeEventListener('pointerdown', unlockMusic);
      window.removeEventListener('keydown', unlockMusic);
    };
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    sounds.muted = next;
  };

  const handleStartGame = async (scenarioId: string | null) => {
    sounds.play('click');
    void music.start();
    const b = await loadMergedBalance();
    const newConfig = await getDefaultConfig(b, scenarioId || undefined);
    const scenario = scenarios.find((candidate) => candidate.id === scenarioId);
    setBalance(newConfig);
    setState(createInitialState(newConfig, undefined, scenario?.initialUpgradeLevels));
    setSelectedScenario(scenarioId);
    setActiveMissionId(null);
    setShowIntro(true);
  };

  const handleStartCampaign = async (missionId: CampaignMissionId) => {
    const mission = getCampaignMission(missionId);
    if (!mission) return;
    sounds.play('click');
    void music.start();
    const base = await loadMergedBalance();
    const missionBalance = mergeBalance(cloneBalance(base), mission.config);
    const initialState = prepareCampaignState(missionId, createInitialState(missionBalance, mission.seed));
    initialState.role = mission.role;
    initialState.running = false;
    setBalance(missionBalance);
    setState(initialState);
    setSelectedScenario(null);
    setActiveMissionId(missionId);
    setShowTutorial(false);
    setActiveCoalitionDoctrine(missionId === 'war_machine' ? 'War Falcon' : 'SPIN DOCTOR');
    setGameStarted(false);
    setShowIntro(true);
  };

  const handleFinishIntro = () => {
    setGameStarted(true);
    setShowIntro(false);
  };

  const checkAdmin = () => {
    if (adminInput.toUpperCase() === 'MAAB8') {
      setIsAdmin(true);
      setShowAdminLogin(false);
      setAdminInput('');
      sounds.play('victory');
    } else {
      sounds.play('defeat');
    }
  };

  useEffect(() => {
    if (!state) return;
    const latestLog = state.combatLog[0];
    if (latestLog && latestLog.satiricalEvent && latestLog.tick !== lastLogTick.current) {
      lastLogTick.current = latestLog.tick;
      const id = nextAnnId.current++;
      const text = latestLog.satiricalEvent;
      setAnnouncements(prev => [...prev.slice(-2), { id, text }]);
      setTimeout(() => {
        setAnnouncements(prev => prev.filter(a => a.id !== id));
      }, 5000);
    }
  }, [state?.combatLog]);

  const step = useCallback(() => {
    if (!balance) return;
    setState(prev => {
      if (!prev) return prev;
      const next = gameTick(prev, balance);
      
      return next;
    });
  }, [balance]);

  const toggleGame = () => {
    sounds.play('click');
    setState(prev => prev ? { ...prev, running: !prev.running } : null);
  };

  const updateSpeed = (speed: number) => {
    sounds.play('click');
    setState(prev => prev ? { ...prev, speed } : null);
  };

  useEffect(() => {
    if (state) sounds.gameSpeed = state.speed;
  }, [state?.speed]);

  useEffect(() => {
    if (!state) return;
    if (state.running && gameStarted) {
      intervalRef.current = setInterval(step, 1000 / state.speed);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state?.running, state?.speed, step, gameStarted]);

  const handleResearch = (id: string) => {
    if (!balance) return;
    if (activeMission && !isCampaignUpgradeAllowed(activeMission, id)) return;
    sounds.play('scan');
    setState(prev => {
      if (!prev) return null;
      const next = startResearch(prev, balance, id);
      return activeMission?.id === 'war_machine' ? { ...next, running: true } : next;
    });
  };
  
  const handleAction = (fn: any, ...args: any[]) => {
    if (!balance) return;
    let sound: any = 'click';
    if (fn.name === 'publicTax' || fn.name === 'issueBonds' || fn.name === 'activateFearBusiness') sound = 'finance';
    sounds.play(sound);
    setState(prev => {
      if (!prev) return null;
      let next = fn(prev, balance, ...args);
      if (activeMission && fn === buyStrike && next.coalition.strikeStock.producing) {
        next = { ...next, running: true };
      }
      if (activeMission?.id === 'the_shield' && fn === buyPatriot && prev.coalition.patriots === 0 && next.coalition.patriots > 0) {
        next = regimeLaunchMissiles(next, 5);
        next = { ...next, running: true };
      }
      return next;
    });
  };

  const handleStrike = (count: number) => {
    sounds.play('launch_strike');
    setState(prev => {
      if (!prev) return null;
      const next = launchStrikes(prev, count);
      return activeMission ? { ...next, running: true } : next;
    });
  };

  const handleFighters = (count: number) => {
    sounds.play('launch_fighter');
    setState(prev => {
      if (!prev) return null;
      const available = Math.min(count, prev.coalition.fighterStock.stock);
      if (available <= 0) return prev;
      const s = JSON.parse(JSON.stringify(prev));
      s.coalition.fighterStock.stock -= available;
      s.coalition.manualFightersToLaunch = (s.coalition.manualFightersToLaunch || 0) + available;
      return s;
    });
  };

  const handleScan = () => {
    if (!balance) return;
    sounds.play('scan');
    setState(prev => {
      if (!prev) return null;
      let next = activateScan(prev, balance);
      const scanStarted = !prev.coalition.scanActive && next.coalition.scanActive;
      const waveSize = activeMission?.id === 'eyes_on_target' ? 3 : activeMission?.id === 'war_machine' ? 7 : 0;
      if (scanStarted && waveSize > 0 && !prev.milestones.campaign_wave_launched) {
        next = regimeLaunchMissiles(next, waveSize);
        next.milestones.campaign_wave_launched = true;
      }
      return activeMission ? { ...next, running: true } : next;
    });
  };

  const setRole = (role: PlayerRole) => {
    sounds.play('click');
    setState(s => s ? ({ ...s, role }) : null);
  };
  
  const impactBufferRef = useRef<Set<string>>(new Set());
  const soundThrottleRef = useRef<number>(0);

  const handleVisualImpact = useCallback((type: string) => {
    impactBufferRef.current.add(type);
    
    // Throttle sounds to one per frame/batch
    if (Date.now() - soundThrottleRef.current < 50) return;
    soundThrottleRef.current = Date.now();

    setTimeout(() => {
      const batch = Array.from(impactBufferRef.current);
      if (batch.length === 0) return;
      
      if (batch.length >= 3 || batch.includes('strike')) {
        sounds.play('triple_boom');
      } else if (batch.length > 1) {
        sounds.play('heavy_impact');
      } else {
        sounds.play('impact');
      }
      impactBufferRef.current.clear();
    }, 10);
  }, []);

  const handleVisualIntercept = useCallback(() => {
    if (Date.now() - soundThrottleRef.current < 30) return; // Light throttle
    sounds.play('intercept');
  }, []);

  const resetGame = async () => {
    sounds.play('victory'); // Retro "restart" feel
    const newConfig = await loadMergedBalance();
    setBalance(newConfig);
    setState(createInitialState(newConfig));
    setActiveMissionId(null);
    setSelectedScenario(null);
    setGameStarted(false);
    setShowIntro(false);
  };

  const handleBuildBase = useCallback((type: 'military' | 'civilian' | 'fake') => {
    if (!balance) return;
    sounds.play('build');
    setState(s => s ? regimeBuildBase(s, balance, type) : null);
    battlefieldRef.current?.addBase();
  }, [balance]);

  const handleBuryByLevel = (level: number) => {
    if (!balance) return;
    sounds.play('build');
    setState(s => s ? buryBaseByLevel(s, balance, level) : null);
  };

  const handleBuyDrones = (n: number) => {
    if (!balance) return;
    sounds.play('click');
    setState(s => s ? buyDrones(s, balance, n) : null);
  };

  const handleBuyMissiles = (n: number) => {
    if (!balance) return;
    sounds.play('click');
    setState(s => s ? buyMissiles(s, balance, n) : null);
  };

  const handleLaunchDrones = (n: number) => {
    sounds.play('launch_drone');
    setState(s => s ? regimeLaunchDrones(s, n) : null);
  };

  const handleLaunchMissiles = (n: number) => {
    sounds.play('launch_missile');
    setState(s => s ? regimeLaunchMissiles(s, n) : null);
  };

  const handleOilShipping = () => {
    if (!balance) return;
    sounds.play('finance');
    setState(s => s ? oilShipping(s, balance) : null);
  };

  const handleKamikazeMine = () => {
    if (!balance) return;
    sounds.play('intercept');
    setState(s => s ? deployKamikazeMine(s, balance) : null);
  };

  const handleRadarLockdown = () => {
    if (!balance) return;
    sounds.play('radar');
    setState(s => s ? radarLockdown(s, balance) : null);
  };

  const toggleAutoBuy = useCallback((side: 'coalition' | 'regime', item: 'drone' | 'missile' | 'strike' | 'fighter') => {
    setState(s => {
      if (!s) return s;
      const ns = JSON.parse(JSON.stringify(s));
      if (side === 'regime') {
        if (item === 'drone') ns.regime.droneStock.autoBuy = !ns.regime.droneStock.autoBuy;
        if (item === 'missile') ns.regime.missileStock.autoBuy = !ns.regime.missileStock.autoBuy;
      } else {
        if (item === 'strike') ns.coalition.strikeStock.autoBuy = !ns.coalition.strikeStock.autoBuy;
        if (item === 'fighter') ns.coalition.fighterStock.autoBuy = !ns.coalition.fighterStock.autoBuy;
      }
      return ns;
    });
  }, []);
  const toggleAutoLaunch = useCallback((side: 'coalition' | 'regime', item: 'drone' | 'missile' | 'strike' | 'fighter') => {
    setState(s => {
      if (!s) return s;
      const ns = JSON.parse(JSON.stringify(s));
      if (side === 'regime') {
        if (item === 'drone') ns.regime.droneStock.autoLaunch = !ns.regime.droneStock.autoLaunch;
        if (item === 'missile') ns.regime.missileStock.autoLaunch = !ns.regime.missileStock.autoLaunch;
      } else {
        if (item === 'strike') ns.coalition.strikeStock.autoLaunch = !ns.coalition.strikeStock.autoLaunch;
        if (item === 'fighter') ns.coalition.fighterStock.autoLaunch = !ns.coalition.fighterStock.autoLaunch;
      }
      return ns;
    });
  }, []);

  const [showTutorial, setShowTutorial] = useState<boolean>(() => {
    return !localStorage.getItem('asymmetric-war-tutorial-seen');
  });

  const handleTutorialComplete = useCallback(() => {
    localStorage.setItem('asymmetric-war-tutorial-seen', '1');
    setShowTutorial(false);
  }, []);

  const campaignProgress = useMemo(
    () => activeMissionId && state ? evaluateCampaignProgress(activeMissionId, state) : null,
    [activeMissionId, state],
  );

  useEffect(() => {
    if (!activeMissionId || campaignProgress?.outcome !== 'success') return;
    sounds.play('victory');
    setState((current) => current && current.running ? { ...current, running: false } : current);
    setCompletedCampaignMissions((current) => {
      if (current.includes(activeMissionId)) return current;
      const next = [...current, activeMissionId];
      localStorage.setItem('asymmetric-war-campaign-complete', JSON.stringify(next));
      return next;
    });
  }, [activeMissionId, campaignProgress?.outcome]);

  useEffect(() => {
    if (campaignProgress?.outcome !== 'failure') return;
    sounds.play('defeat');
    setState((current) => current && current.running ? { ...current, running: false } : current);
  }, [campaignProgress?.outcome]);

  const returnToMenu = async () => {
    const nextBalance = await loadMergedBalance();
    setBalance(nextBalance);
    setState(createInitialState(nextBalance));
    setActiveMissionId(null);
    setSelectedScenario(null);
    setGameStarted(false);
    setShowIntro(false);
  };

  const retryCampaignMission = () => {
    if (activeMissionId) void handleStartCampaign(activeMissionId);
  };

  const startNextCampaignMission = () => {
    if (!activeMissionId) return;
    const index = CAMPAIGN_MISSIONS.findIndex((mission) => mission.id === activeMissionId);
    const next = CAMPAIGN_MISSIONS[index + 1];
    if (next) void handleStartCampaign(next.id);
  };

  useEffect(() => {
    if (!state) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (state.running && !state.gameOver && gameStarted) {
      const ms = Math.min(1000, Math.max(16, 1000 / state.speed));
      intervalRef.current = setInterval(step, ms);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [state?.running, state?.speed, state?.gameOver, gameStarted, step]);

  if (!balance || !state) {
    return <div className="fixed inset-0 bg-[#0a0c10] flex items-center justify-center text-primary font-display text-2xl animate-pulse tracking-[0.2em] text-center">INITIATING<br/>ASYMMETRIC WARFARE ENGINE...</div>;
  }

  const canPlayCoalition = state.role === 'coalition' || state.role === 'both';
  const canPlayRegime = state.role === 'regime' || state.role === 'both';
  const campaignActionEnabled = (action: CampaignAction) => isCampaignActionAvailable(
    activeMission,
    campaignProgress?.step ?? 0,
    action,
  );

  const regimeUpgrades = upgrades.filter(u => u.side === 'regime');
  const coalitionUpgrades = upgrades.filter(u => u.side === 'coalition');
  const regimeBranches = [...new Set(regimeUpgrades.map(u => u.branch))];
  const coalitionBranches = [...new Set(coalitionUpgrades.map(u => u.branch))];
  const coalitionIndustrial = getCoalitionIndustrialProfile(state);
  const regimeIndustrial = getRegimeIndustrialProfile(state);

  const aliveBases = state.regime.bases.filter(b => b.alive);
  const militaryBases = aliveBases.filter(b => b.type === 'military');
  const fd = balance.simulation.fervor;
  const fervorDiscount = Math.max(fd.discountMin, 1 - state.regime.fervor * fd.discountPerFervor);
  const effectiveDroneCost = Math.round(state.regime.droneCost * fervorDiscount * 2);
  const effectiveMissileCost = Math.round(state.regime.missileCost * fervorDiscount * 2);

  const interceptionPct = state.coalition.totalIncoming > 0
    ? Math.round((state.coalition.totalIntercepted / state.coalition.totalIncoming) * balance.global.percentScale)
    : balance.global.percentScale;

  const scanCost = Math.round(
    state.coalition.scanBaseCost * Math.pow(balance.coalition.scan.costExponent, state.coalition.scanConsecutiveCount),
  );

  const auto = balance.simulation.autoBuy;
  const bonds = balance.coalition.bonds;
  const tax = balance.coalition.tax;
  const fear = balance.coalition.fearBusiness;
  const rb = balance.regime.build;
  const buryCfg = balance.regime.bury;
  const oilCfg = balance.regime.oilShipping;
  const oilShipCost = oilCfg.baseCost + state.regime.oilShippingLevel * oilCfg.costPerLevel;
  const rl = balance.regime.radarLockdown;

  const sp = balance.simulation.production;
  const strikeReloadBonus = 1 - (state.upgrades.c_strike_reload?.level ?? 0) * sp.strikeReloadTimeReductionPerLevel;
  const effectiveStrikeTime = Math.max(sp.minStrikeProductionTicks, state.coalition.strikeStock.productionTime * strikeReloadBonus);

  const fighterReloadBonus = 1 - (state.upgrades.c_fighter_reload?.level ?? 0) * sp.fighterReloadTimeReductionPerLevel;
  const effectiveFighterTime = Math.max(sp.minFighterProductionTicks, state.coalition.fighterStock.productionTime * fighterReloadBonus);
  const coalitionEnergy = Math.max(0.05, Math.min(1, (state.coalition.economy + state.coalition.publicSupport) / 200));
  const regimeEnergy = Math.max(0.05, Math.min(1, state.regime.fervor / 100));
  const regimeDensity = Math.max(0.08, Math.min(1, state.regime.dispersion / 100));

  if (showOpening) {
    return <OpeningSequence onComplete={() => setShowOpening(false)} />;
  }

  if (!gameStarted && !showIntro) {
    return (
      <TitleScreen
        scenarios={scenarios}
        completedCampaignMissions={completedCampaignMissions}
        onStartCampaign={(missionId) => void handleStartCampaign(missionId)}
        onStartSkirmish={() => handleStartGame(null)}
        onStartScenario={(scenarioId) => handleStartGame(scenarioId)}
      />
    );
  }

  if (showIntro) {
    if (activeMission) {
      return (
        <CampaignBriefing
          mission={activeMission}
          onStart={handleFinishIntro}
          onBack={() => void returnToMenu()}
        />
      );
    }
    return <IntroSequence onComplete={handleFinishIntro} />;
  }

  return (
    <div className="min-h-screen bg-background scanline relative">
      {/* Hidden Admin Trigger - Top Left Dot */}
      <button 
        onClick={() => {
          if (isAdmin) setIsAdmin(false);
          else setShowAdminLogin(true);
        }}
        className="absolute top-0 left-0 w-4 h-4 opacity-0 hover:opacity-10 z-[100] cursor-default bg-white"
        title={isAdmin ? 'Close Admin Terminal' : 'Admin Terminal'}
        aria-label={isAdmin ? 'Close balance controls' : 'Open balance controls'}
      />

      {showAdminLogin && !isAdmin && (
        <div
          className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[200] flex items-center justify-center p-6 text-foreground"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-protocol-title"
          onKeyDown={(event) => {
            if (event.key === 'Escape') setShowAdminLogin(false);
          }}
        >
          <form
            className="w-80 p-8 border-2 border-primary/40 bg-card space-y-6 shadow-[0_0_40px_rgba(255,191,0,0.15)]"
            onSubmit={(event) => {
              event.preventDefault();
              checkAdmin();
            }}
          >
            <div className="text-center space-y-2">
              <h3 id="admin-protocol-title" className="text-xs text-primary font-pixel uppercase">Admin Protocol</h3>
              <p className="text-[9px] text-muted-foreground">INPUT CLEARANCE CODE</p>
            </div>
            <input
              type="password"
              autoFocus
              value={adminInput}
              onChange={(event) => setAdminInput(event.target.value)}
              className="w-full bg-black border border-primary/20 p-2 text-center font-mono text-primary outline-none focus:border-primary/60"
              placeholder="********"
              aria-label="Clearance code"
            />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 bg-primary/20 border border-primary/40 text-primary text-[10px] font-bold hover:bg-primary/40">UNLOCK</button>
              <button
                type="button"
                onClick={() => {
                  setShowAdminLogin(false);
                  setAdminInput('');
                }}
                className="flex-1 py-2 border border-border text-muted-foreground text-[10px] font-bold hover:text-foreground"
              >
                CANCEL
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-border px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-sm text-primary tracking-widest">ASYMMETRIC WARS</h1>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
            {state.phase} — T{state.tick}
          </span>
          {state.regime.nuclearUnlocked && (
            <span className="text-[10px] text-danger animate-pulse tracking-wider">☢ NUCLEAR {Math.round(state.regime.nuclearProgress)}%</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1" data-tutorial="tutorial-role-select">
            {(['coalition', 'regime', 'both', 'observer'] as PlayerRole[]).map(role => (
              <button key={role} onClick={() => setRole(role)} disabled={Boolean(activeMission)}
                title={role === 'observer' ? 'Watch AI vs AI' : role === 'both' ? 'Manual control for both sides' : `Play as ${role}, AI controls the other`}
                className={`px-3 py-1 text-[10px] uppercase font-display tracking-widest rounded-sm border transition-all ${
                  state.role === role 
                    ? (role === 'coalition' ? 'border-coalition bg-coalition/10 text-coalition shadow-[0_0_10px_rgba(30,144,255,0.2)]' 
                      : role === 'regime' ? 'border-regime bg-regime/10 text-regime shadow-[0_0_10px_rgba(255,69,0,0.2)]'
                      : 'border-primary bg-primary/10 text-primary shadow-[0_0_10px_rgba(255,215,0,0.2)]') 
                    : 'border-border/40 text-muted-foreground hover:border-primary/40 hover:text-foreground'
                }`}>{role}</button>
            ))}
          </div>
          <div className="w-px h-5 bg-border" />
          <div className="flex gap-1">
            {[1, 2, 5, 10].map(s => (
              <button key={s} onClick={() => updateSpeed(s)} disabled={Boolean(activeMission && (s > 2 || !campaignActionEnabled('speed')))}
                className={`px-2 py-1 text-[10px] rounded-sm border transition-colors ${
                  state.speed === s ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'
                }`}>{s}x</button>
            ))}
          </div>
          <button onClick={toggleMute}
            title="Toggle sound effects"
            className={`px-3 py-1 text-xs rounded-sm border font-display tracking-wider transition-colors ${
              muted ? 'border-danger bg-danger/10 text-danger' : 'border-border text-muted-foreground hover:border-primary/30'
            }`}>
            {muted ? 'SFX OFF' : 'SFX ON'}
          </button>
          <MusicControls />
          <button onClick={toggleGame} disabled={!campaignActionEnabled('run')}
            className={`px-3 py-1 text-xs rounded-sm border font-display tracking-wider transition-colors ${
              state.running ? 'border-regime bg-regime/10 text-regime' : 'border-success bg-success/10 text-success-foreground'
            }`}>{state.running ? '■ PAUSE' : '▶ RUN'}</button>
          <button onClick={activeMission ? retryCampaignMission : resetGame} className="px-3 py-1 text-xs rounded-sm border border-border text-muted-foreground hover:border-primary/30 font-display tracking-wider">↺</button>
          <button onClick={() => setShowTutorial(true)} disabled={Boolean(activeMission)}
            className="px-3 py-1 text-xs rounded-sm border border-primary/40 text-primary/60 hover:border-primary hover:text-primary font-display tracking-wider transition-colors">
            ? HELP
          </button>

        </div>
      </header>

      {/* Tutorial Overlay */}
      {showTutorial && <TutorialOverlay onComplete={handleTutorialComplete} />}

      {activeMission && campaignProgress && (
        <CampaignCoach
          mission={activeMission}
          step={campaignProgress.step}
          outcome={campaignProgress.outcome}
          summary={campaignProgress.summary}
          detail={campaignProgress.detail}
          onRetry={retryCampaignMission}
          onNext={startNextCampaignMission}
          onMenu={() => void returnToMenu()}
          hasNext={CAMPAIGN_MISSIONS.some((mission) => mission.number === activeMission.number + 1)}
        />
      )}

      {/* Game Over */}
      {state.gameOver && (
        <div className="fixed inset-0 z-50 bg-background/90 flex items-center justify-center">
          <div className="text-center space-y-4">
            <h2 className={`text-3xl font-display tracking-widest ${state.winner === 'coalition' ? 'text-coalition' : 'text-regime'}`}>
              {state.winner === 'coalition' ? 'COALITION VICTORY' : 'REGIME VICTORY'}
            </h2>
            <p className="text-muted-foreground">{state.winReason}</p>
            <p className="text-sm text-muted-foreground">T{state.tick} — {state.phase}</p>
            <button onClick={resetGame} className="px-6 py-2 border border-primary text-primary font-display tracking-wider hover:bg-primary/10 transition-colors">NEW SIMULATION</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-[280px_1fr_280px] gap-2 p-2" style={{ height: 'calc(100vh - 49px)' }}>
        {/* COALITION SIDE */}
        <div
          className={`faction-column faction-column-coalition overflow-y-auto pr-1 text-[11px] ${state.gameOver && state.winner === 'regime' ? 'is-defeated' : ''}`}
          style={{ '--faction-energy': coalitionEnergy, '--faction-disruption': 1 - coalitionEnergy } as React.CSSProperties}
          data-tutorial="tutorial-coalition-side"
        >
          <div className="sticky top-0 z-10 space-y-2 pb-2">
            <Panel title="HAND FREE" side="coalition">
              <div className="text-center mb-2">
                <span className={`text-2xl font-display tracking-widest ${state.coalition.handFree < 20 ? 'text-danger' : state.coalition.handFree < 50 ? 'text-warning' : 'text-coalition'}`}>
                  {Math.round(state.coalition.handFree)}
                </span>
                <span className="text-muted-foreground text-[10px] ml-1">/ 100</span>
              </div>
              <Bar value={state.coalition.economy} max={100} color="bg-coalition" label="Economy" showDerivative={state.coalition.economyDerivative} />
              <Bar value={state.coalition.publicSupport} max={100} color="bg-coalition" label="Public Support" showDerivative={state.coalition.publicSupportDerivative} />
              <div className="grid grid-cols-3 gap-2 mt-2">
                <Stat label="Debt $" value={state.coalition.debt} color="text-danger" small />
                <Stat label="Cost/t" value={Math.round(state.coalition.maintenanceCost / 10)} color="text-warning" small />
                <Stat label="Intercept" value={`${interceptionPct}%`} color={interceptionPct > 80 ? 'text-success' : interceptionPct > 50 ? 'text-warning' : 'text-danger'} small />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-1">
                <Stat label="Income/t" value={state.coalition.incomePerTick} small />
                <div className="flex flex-col gap-0.5">
                  <span className="stat-label">Intercptrs</span>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-semibold text-coalition">{state.coalition.interceptorStock}/{state.coalition.interceptorMax}</span>
                    {state.coalition.interceptorStock < state.coalition.interceptorMax && (
                      <div className="flex-1 h-1.5 bg-secondary rounded overflow-hidden">
                        <div className="h-full bg-coalition transition-all" style={{ width: `${(state.coalition.interceptorRechargeTimer / (balance.coalition.initial.interceptorRechargeTime || 1)) * 100}%` }} />
                      </div>
                    )}
                  </div>
                </div>
                <Stat label="On Patrol" value={state.coalition.flyingFighters.filter(f => f.state === 'patrol').length} small />
              </div>
              {state.coalition.fearBusinessActive && (
                <div className="mt-1 text-[9px] text-warning animate-pulse">⚡ FEAR BUSINESS — {state.coalition.fearBusinessTimer}t remaining</div>
              )}
            </Panel>
          </div>

          <div className="space-y-2">
            <Panel title="STOCKPILE" side="coalition">
              <StockDisplay label="Strikes" stock={state.coalition.strikeStock.stock} producing={state.coalition.strikeStock.producing}
                progress={state.coalition.strikeStock.productionProgress} time={effectiveStrikeTime} side="coalition" />
              <div className="stock-command-labels stock-command-labels-coalition"><span>Buy / produce</span><span>Launch</span></div>
              <div className="stock-command-row">
                <MicroBtn wide side="coalition" onClick={() => handleAction(buyStrike)} disabled={!canPlayCoalition || !campaignActionEnabled('buy-strike')} className={(
                  (activeMission?.id === 'first_fire' && campaignProgress?.step === 0)
                  || (activeMission?.id === 'cost_of_war' && campaignProgress?.step === 2)
                  || (activeMission?.id === 'eyes_on_target' && campaignProgress?.step === 2)
                ) ? 'campaign-action-focus' : ''} title={`Order ${coalitionIndustrial.strikeBatch} strikes; adds $${(auto.strikeOrderDebt * coalitionIndustrial.strikeBatch).toLocaleString()} debt`}>
                  ↓{coalitionIndustrial.strikeBatch} <span>+$ {formatCompact(auto.strikeOrderDebt * coalitionIndustrial.strikeBatch)}</span>
                </MicroBtn>
                <MicroBtn side="coalition" active={state.coalition.strikeStock.autoBuy} onClick={() => canPlayCoalition && toggleAutoBuy('coalition', 'strike')} disabled={Boolean(activeMission)} title="Automatic strike orders">A↓</MicroBtn>
                <MicroBtn kind="launch" className={`stock-command-launch-start ${(
                  (activeMission?.id === 'first_fire' && campaignProgress?.step === 2)
                  || (activeMission?.id === 'cost_of_war' && campaignProgress?.step === 3 && state.coalition.strikeStock.stock > 0)
                  || (activeMission?.id === 'eyes_on_target' && campaignProgress?.step === 3)
                ) ? 'campaign-action-focus' : ''}`} side="coalition" onClick={() => handleStrike(1)} disabled={!canPlayCoalition || !campaignActionEnabled('launch-strike') || state.coalition.strikeStock.stock < 1} title="Fire one strike">⚡1</MicroBtn>
                <MicroBtn kind="launch" side="coalition" onClick={() => handleStrike(5)} disabled={Boolean(activeMission) || !canPlayCoalition || state.coalition.strikeStock.stock < 5} title="Fire five strikes">×5</MicroBtn>
                <MicroBtn kind="launch" side="coalition" active={state.coalition.strikeStock.autoLaunch} onClick={() => canPlayCoalition && toggleAutoLaunch('coalition', 'strike')} disabled={Boolean(activeMission)} title="Automatic strike launch">A↑</MicroBtn>
              </div>

              <div className="border-t border-border mt-2 pt-2" />
              <StockDisplay label="Fighters" stock={state.coalition.fighterStock.stock} producing={state.coalition.fighterStock.producing}
                progress={state.coalition.fighterStock.productionProgress} time={effectiveFighterTime} side="coalition" />
              <div className="stock-command-labels stock-command-labels-coalition"><span>Buy / produce</span><span>Launch</span></div>
              <div className="stock-command-row">
                <MicroBtn wide side="coalition" onClick={() => handleAction(buyFighter)} disabled={Boolean(activeMission) || !canPlayCoalition} title={`Order ${coalitionIndustrial.fighterBatch} fighters; adds $${(auto.fighterOrderDebt * coalitionIndustrial.fighterBatch).toLocaleString()} debt`}>
                  ↓{coalitionIndustrial.fighterBatch} <span>+$ {formatCompact(auto.fighterOrderDebt * coalitionIndustrial.fighterBatch)}</span>
                </MicroBtn>
                <MicroBtn side="coalition" active={state.coalition.fighterStock.autoBuy} onClick={() => canPlayCoalition && toggleAutoBuy('coalition', 'fighter')} disabled={Boolean(activeMission)} title="Automatic fighter orders">A↓</MicroBtn>
                <MicroBtn kind="launch" className="stock-command-launch-start" side="coalition" onClick={() => handleFighters(2)} disabled={Boolean(activeMission) || !canPlayCoalition || state.coalition.fighterStock.stock < 2} title="Send two fighters on patrol">🚁2</MicroBtn>
                <MicroBtn kind="launch" side="coalition" onClick={() => handleFighters(5)} disabled={Boolean(activeMission) || !canPlayCoalition || state.coalition.fighterStock.stock < 5} title="Send five fighters on patrol">×5</MicroBtn>
                <MicroBtn kind="launch" side="coalition" active={state.coalition.fighterStock.autoLaunch} onClick={() => canPlayCoalition && toggleAutoLaunch('coalition', 'fighter')} disabled={Boolean(activeMission)} title="Automatic fighter patrols">A↑</MicroBtn>
              </div>

              {state.coalition.flyingFighters.length > 0 && (
                <div className="mt-2 flex justify-between border-t border-border/30 pt-2 font-mono text-[8px] uppercase tracking-wider">
                  <span className="text-coalition">Patrol {state.coalition.flyingFighters.filter(f => f.state === 'patrol').length}</span>
                  <span className="text-warning">Return {state.coalition.flyingFighters.filter(f => f.state === 'returning').length}</span>
                  <span className="text-muted-foreground">Reload {state.coalition.flyingFighters.filter(f => f.state === 'reloading').length}</span>
                </div>
              )}
            </Panel>

            <Panel title="COALITION OPERATIONS" side="coalition" className="relative">
              {(state.role === 'regime' || state.role === 'observer' || state.role === 'both') && <AIPanelBadge side="coalition" />}
              {(state.role === 'regime' || state.role === 'observer' || state.role === 'both') && upgrades.find(u => u.side === 'coalition' && state.upgrades[u.id]?.researching) && (
                <div className="text-[9px] text-coalition font-mono animate-pulse mb-2 pr-16 truncate">
                  🔬 AI RESEARCHING: {upgrades.find(u => u.side === 'coalition' && state.upgrades[u.id]?.researching)?.name}
                </div>
              )}
              <div className="command-grid">
                <ActionBtn onClick={() => handleAction(issueBonds)} disabled={!canPlayCoalition || !campaignActionEnabled('issue-bonds')} side="coalition" className={`command-tile ${(
                  (activeMission?.id === 'cost_of_war' && campaignProgress?.step === 0)
                  || (activeMission?.id === 'war_machine' && campaignProgress?.step === 2 && state.coalition.incomePerTick <= 0)
                ) ? 'campaign-action-focus' : ''}`} title={`Treasury bonds: +$${bonds.debtAmount.toLocaleString()} debt, +${bonds.incomePerTick} income/t, +${bonds.economyBoost} economy`}>
                  <span className="command-icon">📜</span><span>Bonds</span><small>+$ {formatCompact(bonds.debtAmount)}</small>
                </ActionBtn>
                <ActionBtn onClick={() => handleAction(publicTax)} disabled={!canPlayCoalition || !campaignActionEnabled('public-tax')} side="coalition" className={`command-tile ${activeMission?.id === 'cost_of_war' && campaignProgress?.step === 1 ? 'campaign-action-focus' : ''}`} title={`Public tax: -$${tax.debtReduction.toLocaleString()} debt, -${tax.publicSupportLoss} support; permanent economic derivative`}>
                  <span className="command-icon">💰</span><span>Tax</span><small>−$ {formatCompact(tax.debtReduction)} · −{tax.publicSupportLoss}♥</small>
                </ActionBtn>
                <ActionBtn onClick={handleScan} disabled={!canPlayCoalition || !campaignActionEnabled('scan') || !state.coalition.scanAvailable || state.coalition.scanActive || state.regime.radarLockdownActive} side="coalition" className={`command-tile ${(
                  (activeMission?.id === 'eyes_on_target' && campaignProgress?.step === 1)
                  || (activeMission?.id === 'war_machine' && campaignProgress?.step === 3)
                ) ? 'campaign-action-focus' : ''}`} title="Reveal hidden bases; consecutive scans become more expensive">
                  <span className="command-icon">🔍</span><span>{state.regime.radarLockdownActive ? 'Jammed' : state.coalition.scanActive ? `${state.coalition.scanTimer}t` : 'Scan'}</span><small>+$ {formatCompact(scanCost)} {state.coalition.scanConsecutiveCount > 0 ? `· ×${state.coalition.scanConsecutiveCount}` : ''}</small>
                </ActionBtn>
                <ActionBtn onClick={() => handleAction(buyPatriot)} disabled={!canPlayCoalition || !campaignActionEnabled('buy-patriot')} side="coalition" className={`command-tile ${(
                  (activeMission?.id === 'the_shield' && campaignProgress?.step === 0)
                  || (activeMission?.id === 'war_machine' && campaignProgress?.step === 2 && state.coalition.patriots < 2)
                ) ? 'campaign-action-focus' : ''}`} title="Buy a Patriot battery and its interceptors">
                  <span className="command-icon">🛡</span><span>Patriot <b>{state.coalition.patriots}</b></span><small>+$ {formatCompact(state.coalition.patriotCost)}</small>
                </ActionBtn>
                <ActionBtn onClick={() => handleAction(buyMinigun)} disabled={Boolean(activeMission) || !canPlayCoalition} side="coalition" className="command-tile" title="Buy a close-range Minigun defense">
                  <span className="command-icon">🔫</span><span>Minigun <b>{state.coalition.miniguns}</b></span><small>+$ {formatCompact(state.coalition.minigunCost)}</small>
                </ActionBtn>
                <ActionBtn onClick={() => handleAction(buildRadar)} disabled={!canPlayCoalition || !campaignActionEnabled('build-radar')} side="coalition" className={`command-tile ${(
                  (activeMission?.id === 'eyes_on_target' && campaignProgress?.step === 0)
                  || (activeMission?.id === 'war_machine' && campaignProgress?.step === 2 && state.coalition.radarSpots < 1)
                ) ? 'campaign-action-focus' : ''}`} title="Build a radar and extend the visible battlefield">
                  <span className="command-icon">📡</span><span>Radar <b>{state.coalition.radarSpots}</b></span><small>+$ {formatCompact(state.coalition.radarSpotCost)}</small>
                </ActionBtn>
                {state.coalition.fearBusinessAvailable && (
                  <ActionBtn onClick={() => handleAction(activateFearBusiness)} disabled={Boolean(activeMission) || !canPlayCoalition} side="coalition" className="command-tile command-tile-wide" title={`Fear Business: sell stocks x${fear.salePriceMultiplier}, +${fear.economyBoost} economy and x${fear.fearMultiplier} scan bonus for ${fear.activeTicks} ticks`}>
                    <span className="command-icon">💀</span><span>Fear Business</span><small>{state.coalition.fearBusinessActive ? `${state.coalition.fearBusinessTimer}t` : `×${fear.fearMultiplier} intel`}</small>
                  </ActionBtn>
                )}
              </div>
            </Panel>

            <div data-tutorial="tutorial-doctrines">
            <Panel title="DOCTRINE" side="coalition">
              {/* Doctrine Tabs */}
              <div className="flex gap-1 mb-2 border-b border-border/30 pb-2">
                {coalitionBranches.map(branch => (
                  <button
                    key={branch}
                    onClick={() => setActiveCoalitionDoctrine(branch)}
                    className={`flex-1 py-1 text-[9px] font-display tracking-wider transition-all rounded ${
                      activeCoalitionDoctrine === branch 
                        ? 'bg-coalition/20 text-coalition border border-coalition/40 font-bold' 
                        : 'bg-secondary/10 text-muted-foreground border border-transparent hover:bg-secondary/20'
                    }`}
                  >
                    {branch}
                  </button>
                ))}
              </div>
              <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                {coalitionUpgrades
                  .filter(u => u.branch === activeCoalitionDoctrine)
                  .sort((a, b) => {
                    const lvlA = state.upgrades[a.id]?.level || 0;
                    const lvlB = state.upgrades[b.id]?.level || 0;
                    if (lvlA > 0 && lvlB === 0) return -1;
                    if (lvlB > 0 && lvlA === 0) return 1;
                    return a.tier - b.tier;
                  })
                  .map(u => (
                    <ResearchButton
                      key={u.id}
                      upgradeId={u.id}
                      state={state}
                      balance={balance}
                      upgrades={upgrades}
                      onResearch={handleResearch}
                      side="coalition"
                      disabled={!canPlayCoalition || !campaignActionEnabled('research-upgrade') || !isCampaignUpgradeAllowed(activeMission, u.id)}
                      highlight={activeMission?.id === 'war_machine' && campaignProgress?.step === 0 && u.id === 'c_precision'}
                    />
                  ))}
              </div>
            </Panel>
            </div>
          </div>
        </div>

        {/* CENTER */}
        <div className="flex flex-col gap-2 min-h-0">
          <Panel title="BATTLEFIELD" className="flex-1 min-h-0 relative overflow-hidden">
            <div className="h-full" data-tutorial="tutorial-battlefield" style={{ minHeight: 300 }}>
              <Battlefield 
            ref={battlefieldRef} 
            state={state} 
            onImpact={handleVisualImpact}
            onIntercept={handleVisualIntercept}
          />
            </div>
          </Panel>
          <Panel title="SITUATION // THE COST OF NOTHING" className="war-room shrink-0">
            <div className="war-accounting-layout">
              <div className="war-total-cost">
                <span>Total committed</span>
                <strong>{formatUsd(state.ledger.totalCommittedUsd)}</strong>
                <small><i className="text-coalition">C {formatUsd(state.ledger.coalitionCommittedUsd)}</i><i className="text-regime">R {formatUsd(state.ledger.regimeCommittedUsd)}</i></small>
              </div>
              <div className="war-primary-metrics">
                <MetricChip label="Status quo" value={formatUsd(state.ledger.costOfStatusQuo)} tone="text-primary" />
                <MetricChip label="Machine" value={<>{state.ledger.industrialEra.replace('-', ' ')} <i>×{formatCompact(state.ledger.industrialScale)}</i></>} tone={state.ledger.industrialEra === 'black-hole' ? 'text-danger' : 'text-primary'} />
                <MetricChip label="Metal" value={`${formatCompact(state.ledger.materialCommittedTons)} t`} />
                <MetricChip label="Intercept" value={`${interceptionPct}%`} tone={interceptionPct > 80 ? 'text-success' : interceptionPct > 50 ? 'text-warning' : 'text-danger'} />
                <MetricChip label="Bases M/C/F" value={`${militaryBases.length}/${aliveBases.filter(b => b.type === 'civilian').length}/${aliveBases.filter(b => b.type === 'fake').length}`} />
                <MetricChip label="Payload / cover" value={<><span className="text-regime">{regimeIndustrial.dronePayload}×</span> / <span className="text-coalition">{coalitionIndustrial.interceptorCoverage}×</span></>} />
              </div>
              <div className="war-derivatives">
                <MetricChip label="Burn derivative / tick" value={formatUsd(state.ledger.burnRateUsdPerTick)} tone="text-warning" />
                <MetricChip label="Strategic movement / tick" value={state.ledger.strategicMovementRate.toExponential(1)} tone="text-muted-foreground" />
              </div>
            </div>
            <div className="absurd-log-line">
              <span className="absurd-log-label">WAR BULLETIN</span>
              <span className="absurd-log-copy">
                {announcements[announcements.length - 1]?.text
                  ?? (state.regime.radarLockdownActive
                    ? `RADAR BLACKOUT: reality unavailable for ${state.regime.radarLockdownTimer} more ticks.`
                    : `${formatUsd(state.ledger.totalCommittedUsd)} committed so far. Strategic progress remains statistically shy.`)}
              </span>
              <span className={`uppercase font-display ${state.phase === 'early' ? 'text-success' : state.phase === 'mid' ? 'text-warning' : 'text-danger'}`}>{state.phase}</span>
            </div>
            <div className="war-log-feed">
              <CombatFeed logs={state.combatLog} />
            </div>
          </Panel>
        </div>

        {/* REGIME SIDE */}
        <div
          className={`faction-column faction-column-regime overflow-y-auto pl-1 text-[11px] ${state.gameOver && state.winner === 'coalition' ? 'is-defeated' : ''}`}
          style={{ '--faction-energy': regimeEnergy, '--faction-density': regimeDensity } as React.CSSProperties}
          data-tutorial="tutorial-regime-side"
        >
          <div className="sticky top-0 z-10 space-y-2 pb-2">
            <Panel title="REGIME COMMAND" side="regime" className="relative">
              {(state.role === 'coalition' || state.role === 'observer' || state.role === 'both') && <AIPanelBadge side="regime" />}
              {/* AI Researching Banner */}
              {(state.role === 'coalition' || state.role === 'observer' || state.role === 'both') && upgrades.find(u => u.side === 'regime' && state.upgrades[u.id]?.researching) && (
                <div className="text-[10px] text-regime font-mono animate-pulse mb-2 border border-regime/30 bg-regime/10 px-2 py-1 rounded">
                  🧪 AI RESEARCHING: {upgrades.find(u => u.side === 'regime' && state.upgrades[u.id]?.researching)?.name}
                </div>
              )}
              <div className="text-center mb-2" data-tutorial="tutorial-resilience">
                <span className={`text-2xl font-display tracking-widest ${state.regime.resilience > 80 ? 'text-danger animate-pulse' : state.regime.resilience > 50 ? 'text-warning' : 'text-regime'}`}>
                  {Math.round(state.regime.resilience)}
                </span>
                <span className="text-muted-foreground text-[10px] ml-1">/ 100</span>
                {state.regime.nuclearUnlocked && <span className="text-danger text-[10px] ml-2">☢ {Math.round(state.regime.nuclearProgress)}%</span>}
              </div>
              <Bar value={state.regime.fervor} max={100} color="bg-regime" label="Fervor" />
              <Bar value={state.regime.dispersion} max={100} color="bg-regime" label="Dispersion" />
              <div className="grid grid-cols-2 gap-2 mt-2">
                <Stat label="Money ◆" value={state.regime.money} color="text-regime" small />
                <Stat label="Regen/t" value={state.regime.moneyRegen.toFixed(1)} small />
              </div>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <Stat label="Bases" value={aliveBases.length} small />
                <Stat label="Oil Lvl" value={state.regime.oilShippingLevel} small />
              </div>
            </Panel>
          </div>

          <div className="space-y-2">
            <Panel title="STOCKPILE" side="regime">
              <StockDisplay label="Drones" stock={state.regime.droneStock.stock} producing={state.regime.droneStock.producing}
                progress={state.regime.droneStock.productionProgress} time={state.regime.droneStock.productionTime} side="regime" />
              <div className="stock-command-labels"><span>Buy / produce</span><span>Launch</span></div>
              <div className="stock-command-row stock-command-row-dense">
                <MicroBtn wide side="regime" onClick={() => handleBuyDrones(1)} disabled={!canPlayRegime || state.regime.money < effectiveDroneCost} title={`Buy one drone instantly for ◆${effectiveDroneCost}`}>↓1 <span>◆{formatCompact(effectiveDroneCost)}</span></MicroBtn>
                <MicroBtn side="regime" onClick={() => handleBuyDrones(5)} disabled={!canPlayRegime || state.regime.money < effectiveDroneCost * 5} title={`Buy five drones for ◆${effectiveDroneCost * 5}`}>×5</MicroBtn>
                <MicroBtn side="regime" onClick={() => handleBuyDrones(20)} disabled={!canPlayRegime || state.regime.money < effectiveDroneCost * 20} title={`Buy twenty drones for ◆${effectiveDroneCost * 20}`}>×20</MicroBtn>
                <MicroBtn side="regime" active={state.regime.droneStock.autoBuy} onClick={() => canPlayRegime && toggleAutoBuy('regime', 'drone')} title="Automatic drone purchases">A↓</MicroBtn>
                <MicroBtn kind="launch" className="stock-command-launch-start" side="regime" onClick={() => handleLaunchDrones(1)} disabled={!canPlayRegime || state.regime.droneStock.stock < 1} title="Launch one drone group">🛩1</MicroBtn>
                <MicroBtn kind="launch" side="regime" onClick={() => handleLaunchDrones(5)} disabled={!canPlayRegime || state.regime.droneStock.stock < 5} title="Launch five drone groups">×5</MicroBtn>
                <MicroBtn kind="launch" side="regime" onClick={() => handleLaunchDrones(20)} disabled={!canPlayRegime || state.regime.droneStock.stock < 20} title="Launch twenty drone groups">×20</MicroBtn>
                <MicroBtn kind="launch" side="regime" active={state.regime.droneStock.autoLaunch} onClick={() => canPlayRegime && toggleAutoLaunch('regime', 'drone')} title="Automatic drone launches">A↑</MicroBtn>
              </div>

              <div className="border-t border-border mt-2 pt-2" />
              <StockDisplay label="Missiles" stock={state.regime.missileStock.stock} producing={state.regime.missileStock.producing}
                progress={state.regime.missileStock.productionProgress} time={state.regime.missileStock.productionTime} side="regime" />
              <div className="stock-command-labels"><span>Buy / produce</span><span>Launch</span></div>
              <div className="stock-command-row stock-command-row-dense">
                <MicroBtn wide side="regime" onClick={() => handleBuyMissiles(1)} disabled={!canPlayRegime || state.regime.money < effectiveMissileCost} title={`Buy one missile instantly for ◆${effectiveMissileCost}`}>↓1 <span>◆{formatCompact(effectiveMissileCost)}</span></MicroBtn>
                <MicroBtn side="regime" onClick={() => handleBuyMissiles(3)} disabled={!canPlayRegime || state.regime.money < effectiveMissileCost * 3} title={`Buy three missiles for ◆${effectiveMissileCost * 3}`}>×3</MicroBtn>
                <MicroBtn side="regime" onClick={() => handleBuyMissiles(10)} disabled={!canPlayRegime || state.regime.money < effectiveMissileCost * 10} title={`Buy ten missiles for ◆${effectiveMissileCost * 10}`}>×10</MicroBtn>
                <MicroBtn side="regime" active={state.regime.missileStock.autoBuy} onClick={() => canPlayRegime && toggleAutoBuy('regime', 'missile')} title="Automatic missile purchases">A↓</MicroBtn>
                <MicroBtn kind="launch" className="stock-command-launch-start" side="regime" onClick={() => handleLaunchMissiles(1)} disabled={!canPlayRegime || state.regime.missileStock.stock < 1} title="Launch one missile group">🚀1</MicroBtn>
                <MicroBtn kind="launch" side="regime" onClick={() => handleLaunchMissiles(2)} disabled={!canPlayRegime || state.regime.missileStock.stock < 2} title="Launch two missile groups">×2</MicroBtn>
                <MicroBtn kind="launch" side="regime" onClick={() => handleLaunchMissiles(10)} disabled={!canPlayRegime || state.regime.missileStock.stock < 10} title="Launch ten missile groups">×10</MicroBtn>
                <MicroBtn kind="launch" side="regime" active={state.regime.missileStock.autoLaunch} onClick={() => canPlayRegime && toggleAutoLaunch('regime', 'missile')} title="Automatic missile launches">A↑</MicroBtn>
              </div>
            </Panel>

            <Panel title="REGIME OPERATIONS" side="regime">
              <div className="command-grid">
                <ActionBtn onClick={() => handleBuildBase('military')} disabled={!canPlayRegime || state.regime.money < state.regime.baseCost} side="regime" className="command-tile" title="Build a military base">
                  <span className="command-icon">🏗</span><span>Military</span><small>◆{formatCompact(state.regime.baseCost)}</small>
                </ActionBtn>
                <ActionBtn onClick={() => handleBuildBase('civilian')} disabled={!canPlayRegime || state.regime.money < state.regime.baseCost * rb.civilianCostMultiplier} side="regime" className="command-tile" title="Build a civilian base that complicates targeting">
                  <span className="command-icon">🏘</span><span>Civilian</span><small>◆{formatCompact(state.regime.baseCost * rb.civilianCostMultiplier)}</small>
                </ActionBtn>
                <ActionBtn onClick={() => handleBuildBase('fake')} disabled={!canPlayRegime || state.regime.money < state.regime.baseCost * rb.fakeCostMultiplier} side="regime" className="command-tile" title="Build a cheap decoy base">
                  <span className="command-icon">🎭</span><span>Decoy</span><small>◆{formatCompact(state.regime.baseCost * rb.fakeCostMultiplier)}</small>
                </ActionBtn>
                {[1, 2, 3].map(lvl => {
                  const eligibleCount = aliveBases.filter(b => b.burialLevel === lvl - 1).length;
                  const tunnelDiscount = 1 - (state.upgrades.r_tunnel_network?.level ?? 0) * buryCfg.tunnelDiscountPerLevel;
                  const buryCost = Math.round((buryCfg.baseCost + (lvl - 1) * buryCfg.costPerBurialLevel) * tunnelDiscount);
                  return (
                    <ActionBtn key={lvl} onClick={() => canPlayRegime && handleBuryByLevel(lvl)} disabled={!canPlayRegime || eligibleCount === 0 || state.regime.money < buryCost} side="regime" className="command-tile" title={`Bury ${eligibleCount} eligible bases to level ${lvl}; increases fervor and hides them from strikes`}>
                      <span className="command-icon">⛏</span><span>Bury L{lvl}</span><small>◆{formatCompact(buryCost)} · {eligibleCount}</small>
                    </ActionBtn>
                  );
                })}
                <ActionBtn onClick={handleOilShipping} disabled={!canPlayRegime || state.regime.money < oilShipCost} side="regime" className="command-tile" title="Expand oil shipping income">
                  <span className="command-icon">🛢</span><span>Oil L{state.regime.oilShippingLevel}</span><small>◆{formatCompact(oilShipCost)}</small>
                </ActionBtn>
                <ActionBtn onClick={handleKamikazeMine} disabled={!canPlayRegime || state.regime.money < state.regime.kamikazeMineCost} side="regime" className="command-tile" title="Deploy a kamikaze mine; costs money and fervor">
                  <span className="command-icon">💣</span><span>Mine</span><small>◆{formatCompact(state.regime.kamikazeMineCost)} · −♥</small>
                </ActionBtn>
                <ActionBtn onClick={handleRadarLockdown} disabled={!canPlayRegime || !state.regime.radarLockdownAvailable} side="regime" className="command-tile" title={`Jam Coalition radar for ${rl.activeTicks} ticks; ${rl.cooldownTicks}-tick cycle`}>
                  <span className="command-icon">📡</span><span>{state.regime.radarLockdownActive ? 'Jamming' : 'Blackout'}</span><small>{state.regime.radarLockdownActive ? `${state.regime.radarLockdownTimer}t` : state.regime.radarLockdownAvailable ? 'READY' : `${state.regime.radarLockdownCooldown}t`}</small>
                </ActionBtn>
              </div>
              {state.regime.baseBuildQueue.length > 0 && (
                <div className="mt-2 space-y-1 border-t border-regime/20 pt-2">
                  {state.regime.baseBuildQueue.slice(0, 3).map((bq, i) => (
                    <div key={i} className="flex items-center gap-2 text-[8px] uppercase">
                      <span className="w-14 truncate">🔨 {bq.type}</span>
                      <div className="flex-1 h-1 bg-secondary rounded overflow-hidden">
                        <div className="h-full bg-regime transition-all" style={{ width: `${((bq.buildTime - bq.timer) / bq.buildTime) * 100}%` }} />
                      </div>
                      <span>{bq.timer}t</span>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <Panel title="DOCTRINE" side="regime">
                {/* Doctrine Tabs */}
                <div className="flex gap-1 mb-2 border-b border-border/30 pb-2">
                  {regimeBranches.map(branch => (
                    <button
                      key={branch}
                      onClick={() => setActiveRegimeDoctrine(branch)}
                      className={`flex-1 py-1 text-[9px] font-display tracking-wider transition-all rounded ${
                        activeRegimeDoctrine === branch 
                          ? 'bg-regime/20 text-regime border border-regime/40 font-bold' 
                          : 'bg-secondary/10 text-muted-foreground border border-transparent hover:bg-secondary/20'
                      }`}
                    >
                      {branch}
                    </button>
                  ))}
                </div>
                <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                  {regimeUpgrades
                    .filter(u => u.branch === activeRegimeDoctrine)
                    .sort((a, b) => {
                      const lvlA = state.upgrades[a.id]?.level || 0;
                      const lvlB = state.upgrades[b.id]?.level || 0;
                      if (lvlA > 0 && lvlB === 0) return -1;
                      if (lvlB > 0 && lvlA === 0) return 1;
                      return a.tier - b.tier;
                    })
                    .map(u => (
                      <ResearchButton 
                        key={u.id} 
                        upgradeId={u.id} 
                        state={state} 
                        balance={balance} 
                        upgrades={upgrades} 
                        onResearch={handleResearch} 
                        side="regime" 
                        disabled={!canPlayRegime}
                      />
                    ))}
                </div>
              </Panel>
          </div>
        </div>
      </div>

      {state.gameOver && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[200] flex items-center justify-center p-6 overflow-y-auto">
          <div className="max-w-4xl w-full bg-card border-2 border-primary/40 p-8 shadow-2xl flex flex-col gap-6 font-mono text-[11px] text-foreground">
            <header className="text-center space-y-4 border-b border-border/50 pb-6">
              <h1 className="text-4xl md:text-5xl font-display tracking-[0.2em] uppercase" style={{ color: state.winner === 'coalition' ? '#3b82f6' : state.winner === 'regime' ? '#ef4444' : '#ffbf00' }}>
                {state.winner === 'coalition' ? 'COALITION VICTORY' : state.winner === 'regime' ? 'REGIME VICTORY' : 'CEASEFIRE'}
              </h1>
              <p className="text-sm text-muted-foreground uppercase tracking-widest">{state.winReason}</p>
            </header>

            <div className="grid md:grid-cols-2 gap-8 mt-4">
              {/* COALITION STATS */}
              <div className="space-y-4">
                <h2 className="text-lg font-display text-coalition text-center border-b border-coalition/30 pb-2">COALITION REPORT</h2>
                
                <div className="space-y-1">
                  <div className="flex justify-between font-bold text-xs"><span className="text-muted-foreground">TOTAL BUDGET SPENT</span><span className="text-danger">◆{Math.round(state.coalition.totalDebtAccumulated).toLocaleString()}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Strikes Launched</span><span>{state.coalition.totalStrikes}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Fighters Launched</span><span>{state.coalition.totalFightersLaunched}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Patriot Interceptors Fired</span><span>{state.coalition.totalPatriotShots}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Minigun Bullets Fired</span><span>{state.coalition.totalMinigunBullets}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Bases Destroyed</span><span className="text-success">{state.coalition.successfulStrikes}</span></div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-coalition font-bold mt-4 mb-2">UPGRADES UNLOCKED</h3>
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(state.upgrades).filter(([id, u]) => u.level > 0 && id.startsWith('c_')).map(([id, u]) => (
                       <span key={id} className="bg-coalition/10 text-coalition px-2 py-0.5 rounded text-[9px]">{upgrades.find(up => up.id === id)?.name} (Lv{u.level})</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* REGIME STATS */}
              <div className="space-y-4">
                <h2 className="text-lg font-display text-regime text-center border-b border-regime/30 pb-2">REGIME REPORT</h2>
                
                <div className="space-y-1">
                  <div className="flex justify-between font-bold text-xs"><span className="text-muted-foreground">TOTAL BUDGET SPENT</span><span className="text-danger">◆{Math.round(state.regime.totalMoneySpent).toLocaleString()}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Drones Launched</span><span>{state.regime.totalDronesLaunched}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Missiles Launched</span><span>{state.regime.totalMissilesLaunched}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Drones Impacted</span><span className="text-success">{state.regime.totalDroneImpacts}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Missiles Impacted</span><span className="text-success">{state.regime.totalMissileImpacts}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Bases Built</span><span>{state.regime.totalBasesBuilt}</span></div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-regime font-bold mt-4 mb-2">UPGRADES UNLOCKED</h3>
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(state.upgrades).filter(([id, u]) => u.level > 0 && id.startsWith('r_')).map(([id, u]) => (
                       <span key={id} className="bg-regime/10 text-regime px-2 py-0.5 rounded text-[9px]">{upgrades.find(up => up.id === id)?.name} (Lv{u.level})</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 text-center space-y-6">
              <h2 className="text-xl md:text-2xl font-display text-primary tracking-widest animate-pulse border-y border-primary/30 py-4">
                LA GUERRE, IL FAUT Y JOUER POUR PAS LA FAIRE !
              </h2>
              <button 
                onClick={resetGame}
                className="px-8 py-3 bg-primary/20 border-2 border-primary text-primary font-bold hover:bg-primary hover:text-black transition-all"
              >
                RETURN TO MENU
              </button>
            </div>
          </div>
        </div>
      )}

      {isAdmin && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 pointer-events-none w-full flex justify-center">
          <BalancePanel
            balance={balance}
            scenarios={scenarios}
            currentScenarioId={selectedScenario}
            onScenariosChange={setScenarios}
            onScenarioSelected={setSelectedScenario}
            onChange={(next) => setBalance(next)}
            onRestart={async (next) => {
              await saveBalanceToStorage(next);
              const b = await loadMergedBalance();
              const scenario = scenarios.find((candidate) => candidate.id === selectedScenario);
              const nextState = createInitialState(b, undefined, scenario?.initialUpgradeLevels);
              nextState.role = state.role;
              nextState.speed = state.speed;
              setBalance(b);
              setState(nextState);
              setActiveMissionId(null);
              setShowTutorial(false);
              setGameStarted(true);
              setShowIntro(false);
              setIsAdmin(false);
            }}
          />
        </div>
      )}
    </div>
  );
}
