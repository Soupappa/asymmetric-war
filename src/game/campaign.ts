import type { BalanceConfig } from './balance';
import type { GameState, PlayerRole } from './types';

export type CampaignMissionId = 'first_fire' | 'the_shield' | 'cost_of_war' | 'eyes_on_target' | 'war_machine';

export type CampaignAction =
  | 'buy-strike'
  | 'launch-strike'
  | 'buy-patriot'
  | 'issue-bonds'
  | 'public-tax'
  | 'build-radar'
  | 'scan'
  | 'research-upgrade'
  | 'run'
  | 'speed';

export interface CampaignStep {
  title: string;
  instruction: string;
  explanation: string;
  cue: string;
}

export interface CampaignMission {
  id: CampaignMissionId;
  number: number;
  name: string;
  subtitle: string;
  lesson: string;
  objective: string;
  briefing: string;
  briefingPoints: string[];
  role: PlayerRole;
  seed: number;
  allowedActions: CampaignAction[];
  steps: CampaignStep[];
  config: Partial<BalanceConfig>;
}

export type CampaignOutcome = 'success' | 'failure' | null;

export interface CampaignProgress {
  step: number;
  outcome: CampaignOutcome;
  summary?: string;
  detail?: string;
}

export const CAMPAIGN_MISSIONS: CampaignMission[] = [
  {
    id: 'first_fire',
    number: 1,
    name: 'PREMIER FEU',
    subtitle: 'Commander, produire, frapper',
    lesson: 'Une frappe n’est pas un bouton magique : elle est commandée, produite, puis consommée.',
    objective: 'Commander une frappe et détruire une base militaire.',
    briefing: 'Le Régime a installé trois bases parfaitement visibles. Aucun brouillage, aucun leurre, aucune riposte : ce terrain est fait pour apprendre le geste fondamental.',
    briefingPoints: [
      'La Coalition paie ses armes en dette : le signe +$ indique un coût futur.',
      'Une commande lance une production courte ; surveille la jauge du stock.',
      'Une frappe met quelques secondes à traverser le champ de bataille.',
    ],
    role: 'coalition',
    seed: 101,
    allowedActions: ['buy-strike', 'launch-strike', 'run', 'speed'],
    steps: [
      {
        title: '1. COMMANDE UNE FRAPPE',
        instruction: 'À gauche, dans STOCKPILE, clique sur le bouton ↓1 de la ligne STRIKES.',
        explanation: 'Tu ne dépenses pas une réserve d’argent : tu ajoutes une commande au crédit militaire. La dette monte immédiatement, l’arme arrive ensuite.',
        cue: 'CHERCHE LE BOUTON ↓1 QUI CLIGNOTE',
      },
      {
        title: '2. REGARDE LA PRODUCTION',
        instruction: 'La simulation avance automatiquement. Observe la petite jauge bleue : elle représente le délai industriel entre la commande et l’arme disponible.',
        explanation: 'Ici la chaîne est accélérée pour la démonstration. Dans une vraie partie, multiplier les commandes multiplie aussi la dette et les capacités de production.',
        cue: 'ATTENDS QUE LE STOCK AFFICHE 1',
      },
      {
        title: '3. AUTORISE LE TIR',
        instruction: 'Le stock contient maintenant une frappe. Clique sur ⚡1, à droite de la même ligne.',
        explanation: 'Commander et tirer sont deux décisions distinctes. Cette séparation permet de constituer une réserve, puis de choisir le moment de l’escalade.',
        cue: 'CLIQUE SUR ⚡1',
      },
      {
        title: '4. SUIS LA FRAPPE',
        instruction: 'Regarde le projectile traverser le champ de bataille jusqu’aux bases rouges.',
        explanation: 'La précision est volontairement parfaite dans cette mission. Plus tard, renseignement, leurres, enfouissement et défense modifieront le résultat.',
        cue: 'IMPACT IMMINENT',
      },
    ],
    config: {
      global: {
        coalitionPibBase: 500_000,
        militaryBaseCount: 3,
        combatLogMaxEntries: 20,
        percentScale: 100,
      },
      phases: {
        earlyMaxTickExclusive: 500,
        midMaxTickExclusive: 1_000,
        nuclearResilienceThreshold: 999,
      },
      coalition: {
        initial: {
          economy: 100,
          publicSupport: 100,
          handFree: 100,
          initialStrikeStock: 0,
          strikeProductionTime: 3,
          strikeAccuracy: 1,
          strikePower: 1,
          initialFighterStock: 0,
          patriots: 0,
          interceptorStock: 0,
          miniguns: 0,
          radarSpots: 0,
        } as BalanceConfig['coalition']['initial'],
        economy: {
          naturalEconomyDecayPerTick: 0,
        } as BalanceConfig['coalition']['economy'],
      },
      regime: {
        initial: {
          money: 0,
          moneyRegen: 0,
          fervor: 0,
          dispersion: 0,
          resilience: 0,
          baseCost: 999_999,
          initialDroneStock: 0,
          initialMissileStock: 0,
          droneProductionTime: 999,
          missileProductionTime: 999,
        } as BalanceConfig['regime']['initial'],
        economy: {
          moneyRegenBase: 0,
          moneyRegenPerAliveBase: 0,
          fervorDecay: 0,
        } as BalanceConfig['regime']['economy'],
      },
      simulation: {
        combat: {
          naturalSupportDecayPerTick: 0,
        } as BalanceConfig['simulation']['combat'],
      },
    },
  },
  {
    id: 'the_shield',
    number: 2,
    name: 'LE BOUCLIER',
    subtitle: 'Acheter une défense, survivre à la salve',
    lesson: 'La défense aérienne transforme une menace visible en dépense automatique — tant qu’elle a du temps et des intercepteurs.',
    objective: 'Acheter un Patriot et intercepter cinq missiles sans aucun impact.',
    briefing: 'Une batterie ennemie est prête à tirer cinq missiles d’exercice. Tu pars sans défense. Ton unique achat déclenchera la salve : ensuite, observe la chaîne détection–tir–interception.',
    briefingPoints: [
      'Un Patriot ajoute une unité de tir et un stock d’intercepteurs.',
      'La détection précoce donne au système plusieurs occasions de tirer.',
      'Une défense peut être excellente et malgré tout être saturée par le nombre.',
    ],
    role: 'coalition',
    seed: 202,
    allowedActions: ['buy-patriot', 'run', 'speed'],
    steps: [
      {
        title: '1. DÉPLOIE LE BOUCLIER',
        instruction: 'À gauche, dans COALITION OPERATIONS, clique sur PATRIOT.',
        explanation: 'L’achat installe une batterie et charge six intercepteurs. Dès ton clic, le Régime lancera cinq missiles : pas de menu supplémentaire, la leçon commence immédiatement.',
        cue: 'CLIQUE SUR PATRIOT',
      },
      {
        title: '2. LA SALVE ARRIVE',
        instruction: 'Observe les cinq missiles rouges. La large couverture radar de l’exercice les révèle tôt ; le Patriot choisit et engage ses cibles automatiquement.',
        explanation: 'Chaque tir consomme un intercepteur. La batterie doit aussi recharger entre deux engagements : la distance devient donc du temps défensif.',
        cue: 'GARDE LES YEUX SUR LE CHAMP DE BATAILLE',
      },
      {
        title: '3. LIS LE RÉSULTAT',
        instruction: 'Les interceptions sont comptabilisées lorsqu’une salve atteint la fin de sa trajectoire.',
        explanation: 'Cette salve est calibrée pour être arrêtée. Plus tard, brouillage, missiles-leurres, faible stock et saturation feront céder le même bouclier.',
        cue: 'BILAN DE LA SALVE EN COURS',
      },
    ],
    config: {
      global: {
        coalitionPibBase: 500_000,
        militaryBaseCount: 3,
        combatLogMaxEntries: 20,
        percentScale: 100,
      },
      phases: {
        earlyMaxTickExclusive: 500,
        midMaxTickExclusive: 1_000,
        nuclearResilienceThreshold: 999,
      },
      coalition: {
        initial: {
          economy: 100,
          publicSupport: 100,
          handFree: 100,
          initialStrikeStock: 0,
          initialFighterStock: 0,
          patriots: 0,
          interceptorStock: 0,
          interceptorRechargeTime: 1,
          patriotCost: 750,
          miniguns: 0,
          radarSpots: 1,
          fogOfWarLimit: 0.9,
        } as BalanceConfig['coalition']['initial'],
        patriots: {
          interceptorsPerPatriot: 6,
          interceptorsGrantedOnPurchase: 6,
          minInterceptorReloadTicks: 1,
        },
        economy: {
          naturalEconomyDecayPerTick: 0,
        } as BalanceConfig['coalition']['economy'],
      },
      regime: {
        initial: {
          money: 0,
          moneyRegen: 0,
          fervor: 0,
          dispersion: 0,
          resilience: 0,
          baseCost: 999_999,
          initialDroneStock: 0,
          initialMissileStock: 5,
          droneProductionTime: 999,
          missileProductionTime: 999,
        } as BalanceConfig['regime']['initial'],
        economy: {
          moneyRegenBase: 0,
          moneyRegenPerAliveBase: 0,
          fervorDecay: 0,
        } as BalanceConfig['regime']['economy'],
      },
      simulation: {
        combat: {
          naturalSupportDecayPerTick: 0,
          patriotBackupRange: 0.25,
        } as BalanceConfig['simulation']['combat'],
      },
    },
  },
  {
    id: 'cost_of_war',
    number: 3,
    name: 'LE PRIX DU FEU',
    subtitle: 'Financer la guerre sans perdre les mains libres',
    lesson: 'La dette achète du temps et des armes ; l’impôt la réduit en consommant du soutien politique.',
    objective: 'Émettre des obligations, lever un impôt puis détruire deux bases avant T90 avec au moins 40 de Hand Free.',
    briefing: 'Deux cibles doivent tomber, mais la Coalition commence avec une économie fragile. Tu dois d’abord créer une marge financière, puis accepter le coût politique de son remboursement avant de mener deux cycles de frappe complets.',
    briefingPoints: [
      'Les obligations ajoutent dette, revenu régulier et tolérance économique.',
      'L’impôt réduit brutalement la dette, mais fait baisser le soutien public.',
      'Hand Free combine économie et soutien : sauver l’un en sacrifiant l’autre peut quand même te paralyser.',
    ],
    role: 'coalition',
    seed: 303,
    allowedActions: ['issue-bonds', 'public-tax', 'buy-strike', 'launch-strike', 'run', 'speed'],
    steps: [
      {
        title: '1. CRÉE UNE MARGE FINANCIÈRE',
        instruction: 'Dans COALITION OPERATIONS, clique sur BONDS pour émettre des obligations.',
        explanation: 'Tu acceptes une dette immédiate en échange d’un revenu par tick, d’un sursaut économique et d’une meilleure tolérance à l’endettement.',
        cue: 'CLIQUE SUR BONDS',
      },
      {
        title: '2. FAIS PAYER L’ARRIÈRE',
        instruction: 'Clique maintenant sur TAX. Regarde simultanément la dette et le soutien public.',
        explanation: 'L’impôt efface la dette plus vite que le revenu courant, mais il consomme du consentement. Une Coalition solvable sans soutien n’a plus les mains libres.',
        cue: 'CLIQUE SUR TAX',
      },
      {
        title: '3. RELANCE LA CHAÎNE DE FRAPPE',
        instruction: 'Commande une frappe avec ↓1. La production est moins instantanée que dans la première leçon.',
        explanation: 'Les actions économiques ne gagnent pas la guerre : elles rendent possibles les commandes militaires qui suivent.',
        cue: 'COMMANDE TA PREMIÈRE FRAPPE',
      },
      {
        title: '4. DÉTRUIS DEUX BASES',
        instruction: 'Produis, lance et recommence jusqu’à deux destructions. Surveille Hand Free et l’horloge : T90 met fin à l’exercice.',
        explanation: 'Tu combines maintenant le cycle appris dans Premier feu avec une contrainte économique. Bonds et Tax restent disponibles si tu dois corriger ta trajectoire.',
        cue: 'DEUX CIBLES · DEUX CYCLES COMPLETS',
      },
    ],
    config: {
      global: {
        coalitionPibBase: 50_000,
        militaryBaseCount: 4,
        combatLogMaxEntries: 20,
        percentScale: 100,
      },
      phases: {
        earlyMaxTickExclusive: 500,
        midMaxTickExclusive: 1_000,
        nuclearResilienceThreshold: 999,
      },
      coalition: {
        initial: {
          economy: 58,
          publicSupport: 82,
          handFree: 48,
          initialStrikeStock: 0,
          strikeProductionTime: 4,
          strikeAccuracy: 1,
          initialFighterStock: 0,
          patriots: 0,
          interceptorStock: 0,
          miniguns: 0,
          radarSpots: 0,
        } as BalanceConfig['coalition']['initial'],
        bonds: {
          debtAmount: 6_000,
          incomePerTick: 60,
          toleranceBonus: 2,
          economyBoost: 12,
        },
        tax: {
          debtReduction: 8_000,
          publicSupportLoss: 12,
          economyBoost: 6,
        },
        economy: {
          maintenanceBase: 30,
          maintenancePerPatriot: 20,
          maintenancePerMinigun: 5,
          maintenancePerRadar: 10,
        } as BalanceConfig['coalition']['economy'],
      },
      regime: {
        initial: {
          money: 0,
          moneyRegen: 0,
          fervor: 0,
          dispersion: 0,
          resilience: 0,
          baseCost: 999_999,
          initialDroneStock: 0,
          initialMissileStock: 0,
          droneProductionTime: 999,
          missileProductionTime: 999,
        } as BalanceConfig['regime']['initial'],
        economy: {
          moneyRegenBase: 0,
          moneyRegenPerAliveBase: 0,
          fervorDecay: 0,
        } as BalanceConfig['regime']['economy'],
      },
      simulation: {
        autoBuy: {
          strikeOrderDebt: 2_500,
        } as BalanceConfig['simulation']['autoBuy'],
        combat: {
          naturalSupportDecayPerTick: 0.04,
        } as BalanceConfig['simulation']['combat'],
      },
    },
  },
  {
    id: 'eyes_on_target',
    number: 4,
    name: 'VOIR AVANT DE FRAPPER',
    subtitle: 'Radar, scan et cible cachée',
    lesson: 'Le radar donne du temps ; le scan transforme une zone incertaine en cibles exploitables pendant une fenêtre très courte.',
    objective: 'Construire un radar, scanner, détruire une base révélée et intercepter la salve de trois missiles.',
    briefing: 'Les bases ont disparu du renseignement courant. Une batterie Patriot héritée de la leçon précédente protège la Coalition, mais une salve partira dès ton premier scan. Tu dois lire le terrain et frapper pendant la fenêtre de révélation.',
    briefingPoints: [
      'Le radar agrandit la zone visible et offre davantage de temps aux défenses.',
      'Le scan alterne entre secteur nord et secteur sud et devient plus cher s’il est répété.',
      'Les leurres révélés sont éliminés par le renseignement ; les frappes doivent viser les bases militaires.',
    ],
    role: 'coalition',
    seed: 404,
    allowedActions: ['build-radar', 'scan', 'issue-bonds', 'public-tax', 'buy-strike', 'launch-strike', 'run', 'speed'],
    steps: [
      {
        title: '1. ÉTENDS LA COUVERTURE RADAR',
        instruction: 'Dans COALITION OPERATIONS, construis un RADAR.',
        explanation: 'Le radar ne révèle pas automatiquement les bases, mais il repousse la ligne de brouillard et donne plus de temps contre les objets entrants.',
        cue: 'CLIQUE SUR RADAR',
      },
      {
        title: '2. OUVRE UNE FENÊTRE DE SCAN',
        instruction: 'Clique sur SCAN. Le premier balayage couvre le secteur sud et déclenche simultanément une salve ennemie.',
        explanation: 'Le scan est temporaire et financé par la dette. Le Patriot travaille automatiquement ; à toi de profiter de la fenêtre pour attaquer.',
        cue: 'CLIQUE SUR SCAN',
      },
      {
        title: '3. COMMANDE SOUS PRESSION',
        instruction: 'Commande une frappe pendant que les missiles avancent et que le scan reste actif.',
        explanation: 'Tu dois désormais gérer deux temporalités : la production offensive et le temps de réaction défensif.',
        cue: 'COMMANDE UNE FRAPPE',
      },
      {
        title: '4. FRAPPE LA CIBLE RÉVÉLÉE',
        instruction: 'Dès que la frappe est prête, lance-la avec ⚡1.',
        explanation: 'La frappe suit les coordonnées révélées. Le leurre du secteur sera retiré par le scan ; la base militaire devient la cible utile.',
        cue: 'LANCE AVANT LA FIN DU SCAN',
      },
      {
        title: '5. TIENS LES DEUX FRONTS',
        instruction: 'Observe l’impact offensif et le bilan des trois missiles. La mission exige une base détruite et zéro fuite.',
        explanation: 'Radar, scan, frappe et interception forment désormais un seul système opérationnel.',
        cue: 'UNE DESTRUCTION · TROIS INTERCEPTIONS',
      },
    ],
    config: {
      global: {
        coalitionPibBase: 80_000,
        militaryBaseCount: 4,
        combatLogMaxEntries: 20,
        percentScale: 100,
      },
      phases: {
        earlyMaxTickExclusive: 500,
        midMaxTickExclusive: 1_000,
        nuclearResilienceThreshold: 999,
      },
      coalition: {
        initial: {
          economy: 75,
          publicSupport: 85,
          handFree: 64,
          initialStrikeStock: 0,
          strikeProductionTime: 3,
          strikeAccuracy: 1,
          initialFighterStock: 0,
          patriots: 1,
          interceptorStock: 5,
          interceptorRechargeTime: 1,
          miniguns: 0,
          radarSpots: 0,
          radarSpotCost: 1_000,
          fogOfWarLimit: 0.25,
          scanBaseCost: 400,
        } as BalanceConfig['coalition']['initial'],
        patriots: {
          interceptorsPerPatriot: 5,
          interceptorsGrantedOnPurchase: 5,
          minInterceptorReloadTicks: 1,
        },
        fog: {
          radarSpotVisibilityPerSpot: 0.45,
          radarMaxVisibility: 0.9,
        } as BalanceConfig['coalition']['fog'],
        scan: {
          activeTicks: 20,
        } as BalanceConfig['coalition']['scan'],
      },
      regime: {
        initial: {
          money: 0,
          moneyRegen: 0,
          fervor: 0,
          dispersion: 0,
          resilience: 0,
          baseCost: 999_999,
          initialDroneStock: 0,
          initialMissileStock: 3,
          droneProductionTime: 999,
          missileProductionTime: 999,
        } as BalanceConfig['regime']['initial'],
        economy: {
          moneyRegenBase: 0,
          moneyRegenPerAliveBase: 0,
          fervorDecay: 0,
        } as BalanceConfig['regime']['economy'],
      },
      simulation: {
        combat: {
          naturalSupportDecayPerTick: 0.03,
          patriotBackupRange: 0.35,
        } as BalanceConfig['simulation']['combat'],
      },
    },
  },
  {
    id: 'war_machine',
    number: 5,
    name: 'ÉPREUVE DU FEU',
    subtitle: 'Doctrine, préparation et opération combinée',
    lesson: 'Une amélioration n’est utile que si économie, renseignement, défense et tempo permettent d’exploiter son avantage.',
    objective: 'Rechercher Precision Guidance, préparer Bonds + 2 Patriots + Radar, puis détruire 3 bases avec au plus 1 impact et 35 de Hand Free avant T180.',
    briefing: 'Fin de l’exercice assisté. Quatre bases militaires et deux leurres sont répartis entre les secteurs. Sept missiles partiront au premier scan. Tu connais chaque outil séparément ; cette fois, tu dois les faire fonctionner ensemble.',
    briefingPoints: [
      'La doctrine consomme de la dette et du temps avant de produire son effet.',
      'Deux Patriots sont nécessaires pour absorber la salve sans saturation probable.',
      'Un seul scan ne couvre pas les deux secteurs : planifie plusieurs fenêtres et plusieurs frappes.',
    ],
    role: 'coalition',
    seed: 505,
    allowedActions: ['research-upgrade', 'issue-bonds', 'public-tax', 'buy-patriot', 'build-radar', 'scan', 'buy-strike', 'launch-strike', 'run', 'speed'],
    steps: [
      {
        title: '1. CHOISIS UN AVANTAGE DOCTRINAL',
        instruction: 'Dans WAR FALCON, lance la recherche PRECISION GUIDANCE.',
        explanation: 'La précision de base est volontairement médiocre. La recherche prend du temps et ajoute de la dette, mais elle transforme ensuite chaque frappe.',
        cue: 'RECHERCHE PRECISION GUIDANCE',
      },
      {
        title: '2. LAISSE LA RECHERCHE ABOUTIR',
        instruction: 'La simulation avance automatiquement. Observe la barre de recherche et le coût déjà engagé.',
        explanation: 'Une doctrine n’est pas instantanée : elle immobilise du capital avant de modifier la capacité opérationnelle.',
        cue: 'RECHERCHE EN COURS',
      },
      {
        title: '3. PRÉPARE L’OPÉRATION',
        instruction: 'Émets au moins une obligation, déploie deux Patriots et construis un Radar. L’ordre est libre.',
        explanation: 'Tu prépares simultanément le financement, la capacité d’interception et la profondeur de détection. Le scan reste verrouillé tant que cette base n’est pas solide.',
        cue: 'BONDS + 2 PATRIOTS + 1 RADAR',
      },
      {
        title: '4. DÉCLENCHE LA CRISE',
        instruction: 'Lance un SCAN lorsque tu es prêt. Sept missiles décolleront immédiatement.',
        explanation: 'Le scan révèle un secteur, mais il révèle aussi ton intention. À partir de ce clic, offense et défense avancent sur la même horloge.',
        cue: 'VÉRIFIE TES STOCKS, PUIS SCAN',
      },
      {
        title: '5. COMMANDE SANS ASSISTANCE',
        instruction: 'Détruis trois bases. Alterne les secteurs avec de nouveaux scans, produis tes frappes, corrige la dette et renforce la défense si nécessaire.',
        explanation: 'Il n’existe plus de séquence unique. Tu dois arbitrer comme dans une vraie partie : temps, information, dette, soutien et saturation.',
        cue: '3 BASES · ≤1 IMPACT · HAND FREE ≥35 · AVANT T180',
      },
    ],
    config: {
      global: {
        coalitionPibBase: 100_000,
        militaryBaseCount: 6,
        combatLogMaxEntries: 30,
        percentScale: 100,
      },
      phases: {
        earlyMaxTickExclusive: 500,
        midMaxTickExclusive: 1_000,
        nuclearResilienceThreshold: 999,
      },
      coalition: {
        initial: {
          economy: 68,
          publicSupport: 82,
          handFree: 56,
          initialStrikeStock: 3,
          strikeProductionTime: 5,
          strikeAccuracy: 0.35,
          initialFighterStock: 0,
          patriots: 0,
          interceptorStock: 0,
          interceptorRechargeTime: 1,
          patriotCost: 1_200,
          miniguns: 0,
          radarSpots: 0,
          radarSpotCost: 1_500,
          fogOfWarLimit: 0.2,
          scanBaseCost: 600,
        } as BalanceConfig['coalition']['initial'],
        patriots: {
          interceptorsPerPatriot: 5,
          interceptorsGrantedOnPurchase: 5,
          minInterceptorReloadTicks: 1,
        },
        bonds: {
          debtAmount: 8_000,
          incomePerTick: 55,
          toleranceBonus: 1,
          economyBoost: 10,
        },
        tax: {
          debtReduction: 6_000,
          publicSupportLoss: 9,
          economyBoost: 4,
        },
        fog: {
          radarSpotVisibilityPerSpot: 0.4,
          radarMaxVisibility: 0.9,
        } as BalanceConfig['coalition']['fog'],
        scan: {
          activeTicks: 16,
        } as BalanceConfig['coalition']['scan'],
      },
      regime: {
        initial: {
          money: 0,
          moneyRegen: 0,
          fervor: 0,
          dispersion: 0,
          resilience: 0,
          baseCost: 999_999,
          initialDroneStock: 0,
          initialMissileStock: 7,
          droneProductionTime: 999,
          missileProductionTime: 999,
        } as BalanceConfig['regime']['initial'],
        economy: {
          moneyRegenBase: 0,
          moneyRegenPerAliveBase: 0,
          fervorDecay: 0,
        } as BalanceConfig['regime']['economy'],
      },
      upgrades: {
        c_precision: {
          tier: 1,
          researchTime: 6,
          baseCost: 1_000,
          strikeAccuracyPerLevel: 0.65,
        },
      } as BalanceConfig['upgrades'],
      simulation: {
        combat: {
          naturalSupportDecayPerTick: 0.06,
          missileImpactSupportMultiplier: 3,
          patriotBackupRange: 0.35,
        } as BalanceConfig['simulation']['combat'],
      },
    },
  },
];

export function getCampaignMission(id: CampaignMissionId | null): CampaignMission | null {
  return id ? CAMPAIGN_MISSIONS.find((mission) => mission.id === id) ?? null : null;
}

export function evaluateCampaignProgress(
  missionId: CampaignMissionId,
  state: GameState,
): CampaignProgress {
  if (missionId === 'first_fire') {
    if (state.coalition.successfulStrikes >= 1) {
      return {
        step: 3,
        outcome: 'success',
        summary: 'Cible détruite. Tu as parcouru toute la chaîne : commande, production, lancement, impact.',
      };
    }
    if (state.coalition.totalStrikes >= 1 || state.coalition.flyingStrikes.length > 0) {
      return { step: 3, outcome: null };
    }
    if (state.coalition.strikeStock.stock >= 1) {
      return { step: 2, outcome: null };
    }
    if (state.coalition.strikeStock.producing || state.coalition.totalDebtAccumulated > 0) {
      return { step: 1, outcome: null };
    }
    return { step: 0, outcome: null };
  }

  if (missionId === 'the_shield') {
    if (state.regime.totalMissileImpacts > 0) {
      return {
        step: 2,
        outcome: 'failure',
        summary: 'Un missile a traversé. Recommence : le Patriot doit être déployé avant le départ de la salve.',
      };
    }
    if (state.coalition.totalMissilesIncoming >= 5) {
      if (state.coalition.totalMissilesIntercepted >= 5) {
        return {
          step: 2,
          outcome: 'success',
          summary: 'Cinq menaces, cinq interceptions. Le bouclier a tenu — et consommé cinq intercepteurs pour y parvenir.',
        };
      }
      return {
        step: 2,
        outcome: 'failure',
        summary: 'La salve est passée en partie. Réessaie pour observer la chaîne défensive complète.',
      };
    }
    if (state.coalition.totalPatriotShots > 0) {
      return { step: 2, outcome: null };
    }
    if (state.coalition.patriots > 0 || state.regime.flyingMissiles.length > 0) {
      return { step: 1, outcome: null };
    }
    return { step: 0, outcome: null };
  }

  if (missionId === 'cost_of_war') {
    const detail = `BASES ${state.coalition.successfulStrikes}/2 · HAND FREE ${Math.round(state.coalition.handFree)} · T${state.tick}/90`;
    if (state.coalition.successfulStrikes >= 2 && state.coalition.handFree >= 40) {
      return {
        step: 3,
        outcome: 'success',
        summary: `Deux bases détruites à T${state.tick}, avec ${Math.round(state.coalition.handFree)} de Hand Free. Tu as financé puis exécuté l’opération sans perdre ta liberté d’action.`,
        detail,
      };
    }
    if (state.tick >= 90 || state.coalition.handFree < 20 || state.gameOver) {
      return {
        step: 3,
        outcome: 'failure',
        summary: state.tick >= 90
          ? 'Le délai est dépassé. Utilise la production en continu et lance chaque frappe dès qu’elle est prête.'
          : 'Hand Free s’est effondré. Les armes ne suffisent pas si économie et soutien divergent.',
        detail,
      };
    }
    if (state.coalition.incomePerTick <= 0) return { step: 0, outcome: null, detail };
    if (state.coalition.publicTaxLevel <= 0) return { step: 1, outcome: null, detail };
    if (state.coalition.totalStrikes === 0 && state.coalition.strikeStock.stock === 0 && !state.coalition.strikeStock.producing) {
      return { step: 2, outcome: null, detail };
    }
    return { step: 3, outcome: null, detail };
  }

  if (missionId === 'eyes_on_target') {
    const detail = `BASES ${state.coalition.successfulStrikes}/1 · MISSILES ${state.coalition.totalMissilesIntercepted}/3 · T${state.tick}/100`;
    if (state.regime.totalMissileImpacts > 0 || state.tick >= 100 || state.gameOver) {
      return {
        step: 4,
        outcome: 'failure',
        summary: state.regime.totalMissileImpacts > 0
          ? 'Un missile a traversé. Le radar et le Patriot doivent être prêts avant de déclencher le scan.'
          : 'La fenêtre opérationnelle est passée. Prépare puis frappe sans laisser le scan expirer.',
        detail,
      };
    }
    if (state.coalition.successfulStrikes >= 1 && state.coalition.totalMissilesIncoming >= 3 && state.coalition.totalMissilesIntercepted >= 3) {
      return {
        step: 4,
        outcome: 'success',
        summary: 'Cible révélée et détruite, trois missiles interceptés. Tu as fait travailler renseignement, offense et défense sur la même horloge.',
        detail,
      };
    }
    if (state.coalition.radarSpots < 1) return { step: 0, outcome: null, detail };
    const scanUsed = state.coalition.scanActive || state.coalition.scanConsecutiveCount > 0
      || state.regime.flyingMissiles.length > 0 || state.coalition.totalMissilesIncoming > 0;
    if (!scanUsed) return { step: 1, outcome: null, detail };
    if (state.coalition.totalStrikes === 0 && state.coalition.strikeStock.stock === 0 && !state.coalition.strikeStock.producing) {
      return { step: 2, outcome: null, detail };
    }
    if (state.coalition.totalStrikes === 0) return { step: 3, outcome: null, detail };
    return { step: 4, outcome: null, detail };
  }

  const militaryAlive = state.regime.bases.filter((base) => base.alive && base.type === 'military').length;
  const basesDestroyed = Math.max(0, 4 - militaryAlive);
  const detail = `BASES ${basesDestroyed}/3 · IMPACTS ${state.regime.totalMissileImpacts}/1 · HAND FREE ${Math.round(state.coalition.handFree)} · T${state.tick}/180`;
  const precisionLevel = state.upgrades.c_precision?.level ?? 0;
  if (
    basesDestroyed >= 3
    && state.coalition.totalMissilesIncoming >= 7
    && state.regime.totalMissileImpacts <= 1
    && state.coalition.handFree >= 35
  ) {
    return {
      step: 4,
      outcome: 'success',
      summary: `Trois bases détruites, ${state.regime.totalMissileImpacts} impact et ${Math.round(state.coalition.handFree)} de Hand Free. La chaîne complète tient sous pression.`,
      detail,
    };
  }
  if (
    (state.coalition.totalMissilesIncoming >= 7 && state.regime.totalMissileImpacts > 1)
    || state.coalition.handFree < 20
    || state.tick >= 180
    || state.gameOver
  ) {
    return {
      step: 4,
      outcome: 'failure',
      summary: state.regime.totalMissileImpacts > 1
        ? 'Le bouclier a été saturé. Deux Patriots avant le scan changent complètement la géométrie de la salve.'
        : 'La machine s’est désynchronisée. Prépare financement, défense et radar avant de déclencher la crise.',
      detail,
    };
  }
  if (precisionLevel < 1) {
    return { step: state.upgrades.c_precision?.researching ? 1 : 0, outcome: null, detail };
  }
  const prepared = state.coalition.incomePerTick > 0 && state.coalition.patriots >= 2 && state.coalition.radarSpots >= 1;
  if (!prepared) return { step: 2, outcome: null, detail };
  const crisisStarted = state.coalition.scanActive || state.coalition.scanConsecutiveCount > 0
    || state.regime.flyingMissiles.length > 0 || state.coalition.totalMissilesIncoming > 0;
  if (!crisisStarted) return { step: 3, outcome: null, detail };
  return { step: 4, outcome: null, detail };
}

export function isCampaignActionAllowed(mission: CampaignMission | null, action: CampaignAction): boolean {
  return !mission || mission.allowedActions.includes(action);
}

export function isCampaignActionAvailable(
  mission: CampaignMission | null,
  step: number,
  action: CampaignAction,
): boolean {
  if (!mission) return true;
  if (!isCampaignActionAllowed(mission, action)) return false;
  if (action === 'run' || action === 'speed') return true;

  if (mission.id === 'first_fire') {
    if (action === 'buy-strike') return step <= 1;
    return action === 'launch-strike' && step >= 2;
  }
  if (mission.id === 'the_shield') return action === 'buy-patriot' && step === 0;
  if (mission.id === 'cost_of_war') {
    if (step === 0) return action === 'issue-bonds';
    if (step === 1) return action === 'public-tax';
    return ['issue-bonds', 'public-tax', 'buy-strike', 'launch-strike'].includes(action);
  }
  if (mission.id === 'eyes_on_target') {
    if (step === 0) return action === 'build-radar';
    if (step === 1) return action === 'scan';
    return ['scan', 'issue-bonds', 'public-tax', 'buy-strike', 'launch-strike'].includes(action);
  }
  if (step === 0) return action === 'research-upgrade';
  if (step === 1) return false;
  if (step === 2) return ['issue-bonds', 'public-tax', 'buy-patriot', 'build-radar'].includes(action);
  if (step === 3) return ['issue-bonds', 'public-tax', 'buy-patriot', 'build-radar', 'scan'].includes(action);
  return true;
}

export function isCampaignUpgradeAllowed(mission: CampaignMission | null, upgradeId: string): boolean {
  return !mission || (mission.id === 'war_machine' && upgradeId === 'c_precision');
}

export function prepareCampaignState(missionId: CampaignMissionId, source: GameState): GameState {
  if (missionId !== 'eyes_on_target' && missionId !== 'war_machine') return source;
  const state: GameState = JSON.parse(JSON.stringify(source));
  state.regime.bases.forEach((base, index) => {
    const fake = missionId === 'eyes_on_target' ? index >= 2 : index === 2 || index === 3;
    base.type = fake ? 'fake' : 'military';
    base.scansRequired = fake ? 1 : 0;
    base.scansReceived = 0;
    base.revealed = false;
    base.revealedType = null;
    base.visibleAfterScan = false;
    base.hiddenBase = true;
    base.knownToCoalition = false;
  });
  return state;
}
