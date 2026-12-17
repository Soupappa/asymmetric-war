import liveBalance from '@/data/balance.json';
import { cloneBalance, DEFAULT_BALANCE, mergeBalance, type BalanceConfig } from './balance';

export interface TuningPreset {
  id: string;
  name: string;
  description: string;
  result: string;
  tone: 'reference' | 'tactical' | 'industrial' | 'deluge' | 'long-war';
  config: unknown;
}
export const BALANCE_TUNING_PRESETS: TuningPreset[] = [
  {
    id: 'reference_originale',
    name: 'Référence originale',
    description: 'Le témoin avant fine-tuning : guerre courte, soutien fragile et avantage massif au Régime.',
    result: 'Coalition 8 % · Régime 92 % · médiane 446t',
    tone: 'reference',
    config: {
      global: { militaryBaseCount: 20 },
      regime: { initial: { missileProductionTime: 8, missileCost: 25, initialMissileStock: 20 } },
      coalition: {
        initial: {
          publicSupport: 40,
          handFree: 80,
          interceptorStock: 40,
          interceptorRechargeTime: 0.6,
          patriots: 10,
        },
        patriots: {
          interceptorsPerPatriot: 1,
          interceptorsGrantedOnPurchase: 1,
          minInterceptorReloadTicks: 4,
        },
      },
      simulation: {
        production: { minMissileProductionTicks: 2 },
        combat: {
          missileImpactSupportMultiplier: 1.5,
          droneImpactSupportMultiplier: 0.2,
          naturalSupportDecayPerTick: 0.02,
        },
      },
      upgrades: {
        c_interceptor_reload: {
          interceptorBaseRechargeTime: 2,
          interceptorRechargeReductionPerLevel: 0.15,
        },
      },
    },
  },
  {
    id: 'duel_tactique',
    name: 'Duel tactique',
    description: 'Peu de missiles, Patriots limités et recharge longue. Chaque salve compte, mais les upgrades peuvent mener jusqu’à 1 tick.',
    result: 'Coalition 25 % · Régime 75 % · médiane 527t',
    tone: 'tactical',
    config: {
      global: { militaryBaseCount: 20 },
      regime: { initial: { missileProductionTime: 18, missileCost: 60, initialMissileStock: 10 } },
      coalition: {
        initial: {
          publicSupport: 75,
          handFree: 60,
          interceptorStock: 6,
          interceptorRechargeTime: 9,
          patriots: 3,
        },
        patriots: {
          interceptorsPerPatriot: 2,
          interceptorsGrantedOnPurchase: 2,
          minInterceptorReloadTicks: 1,
        },
      },
      simulation: {
        production: { minMissileProductionTicks: 1 },
        combat: {
          missileImpactSupportMultiplier: 1.5,
          droneImpactSupportMultiplier: 0.2,
          naturalSupportDecayPerTick: 0.02,
        },
      },
      upgrades: {
        c_interceptor_reload: {
          interceptorBaseRechargeTime: 9,
          interceptorRechargeReductionPerLevel: 1,
        },
      },
    },
  },
  {
    id: 'course_industrielle',
    name: 'Course industrielle',
    description: 'Cadence standard, stocks cohérents et défense intermédiaire : les deux machines accélèrent sans déluge immédiat.',
    result: 'Coalition 34 % · Régime 66 % · médiane 538t',
    tone: 'industrial',
    config: {
      global: { militaryBaseCount: 20 },
      regime: { initial: { missileProductionTime: 8, missileCost: 25, initialMissileStock: 20 } },
      coalition: {
        initial: {
          publicSupport: 75,
          handFree: 60,
          interceptorStock: 12,
          interceptorRechargeTime: 5,
          patriots: 6,
        },
        patriots: {
          interceptorsPerPatriot: 2,
          interceptorsGrantedOnPurchase: 2,
          minInterceptorReloadTicks: 1,
        },
      },
      simulation: {
        production: { minMissileProductionTicks: 1 },
        combat: {
          missileImpactSupportMultiplier: 1.5,
          droneImpactSupportMultiplier: 0.2,
          naturalSupportDecayPerTick: 0.02,
        },
      },
      upgrades: {
        c_interceptor_reload: {
          interceptorBaseRechargeTime: 5,
          interceptorRechargeReductionPerLevel: 0.5,
        },
      },
    },
  },
  {
    id: 'deluge_soutenable',
    name: 'Déluge soutenable',
    description: 'Missiles bon marché et nombreux face à une grille Patriot large. L’usure politique est amortie pour laisser la course respirer.',
    result: 'Coalition 38 % · Régime 62 % · médiane 543t',
    tone: 'deluge',
    config: {
      global: { militaryBaseCount: 20 },
      regime: { initial: { missileProductionTime: 3, missileCost: 12, initialMissileStock: 60 } },
      coalition: {
        initial: {
          publicSupport: 80,
          handFree: 64,
          interceptorStock: 48,
          interceptorRechargeTime: 3,
          patriots: 12,
        },
        patriots: {
          interceptorsPerPatriot: 4,
          interceptorsGrantedOnPurchase: 4,
          minInterceptorReloadTicks: 1,
        },
      },
      simulation: {
        production: { minMissileProductionTicks: 1 },
        combat: {
          missileImpactSupportMultiplier: 1,
          droneImpactSupportMultiplier: 0.1,
          naturalSupportDecayPerTick: 0.005,
        },
      },
      upgrades: {
        c_interceptor_reload: {
          interceptorBaseRechargeTime: 3,
          interceptorRechargeReductionPerLevel: 0.25,
        },
      },
    },
  },
  {
    id: 'guerre_longue_30',
    name: 'Guerre longue · 30 bases',
    description: 'Front plus profond, soutien robuste et impacts moins terminaux. L’industrialisation commence réellement à changer la guerre.',
    result: 'Coalition 41 % · Régime 59 % · médiane 617t · industrie ×2,8',
    tone: 'long-war',
    config: {
      global: { militaryBaseCount: 30 },
      regime: { initial: { missileProductionTime: 3, missileCost: 12, initialMissileStock: 60 } },
      coalition: {
        initial: {
          publicSupport: 100,
          handFree: 80,
          interceptorStock: 48,
          interceptorRechargeTime: 3,
          patriots: 12,
        },
        patriots: {
          interceptorsPerPatriot: 4,
          interceptorsGrantedOnPurchase: 4,
          minInterceptorReloadTicks: 1,
        },
      },
      simulation: {
        production: { minMissileProductionTicks: 1 },
        combat: {
          missileImpactSupportMultiplier: 0.5,
          droneImpactSupportMultiplier: 0.05,
          naturalSupportDecayPerTick: 0.002,
        },
      },
      upgrades: {
        c_interceptor_reload: {
          interceptorBaseRechargeTime: 3,
          interceptorRechargeReductionPerLevel: 0.25,
        },
      },
    },
  },
  {
    id: 'guerre_longue_35',
    name: 'Guerre longue · 35 bases',
    description: 'Le point d’ancrage retenu : fins variées, avantage Régime contenu et pics exponentiels observés jusqu’à ×9.',
    result: 'Coalition 42 % · Régime 58 % · médiane 605t · P90 803t',
    tone: 'long-war',
    config: {
      global: { militaryBaseCount: 35 },
      regime: { initial: { missileProductionTime: 3, missileCost: 12, initialMissileStock: 60 } },
      coalition: {
        initial: {
          publicSupport: 100,
          handFree: 80,
          interceptorStock: 48,
          interceptorRechargeTime: 3,
          patriots: 12,
        },
        patriots: {
          interceptorsPerPatriot: 4,
          interceptorsGrantedOnPurchase: 4,
          minInterceptorReloadTicks: 1,
        },
      },
      simulation: {
        production: { minMissileProductionTicks: 1 },
        combat: {
          missileImpactSupportMultiplier: 0.3,
          droneImpactSupportMultiplier: 0.03,
          naturalSupportDecayPerTick: 0.001,
        },
      },
      upgrades: {
        c_interceptor_reload: {
          interceptorBaseRechargeTime: 3,
          interceptorRechargeReductionPerLevel: 0.25,
        },
      },
    },
  },
];

const TUNING_BASE_BALANCE = mergeBalance(cloneBalance(DEFAULT_BALANCE), liveBalance);

export function buildTuningPresetBalance(preset: TuningPreset): BalanceConfig {
  return mergeBalance(cloneBalance(TUNING_BASE_BALANCE), preset.config);
}

