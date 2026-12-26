import shippedBalance from '@/data/balance.json';
import shippedPresets from '@/data/presets.json';
import { DEFAULT_BALANCE, mergeBalance, cloneBalance, type BalanceConfig, type BalancePatch } from './balance';
import { fetchJsonData, saveJsonData } from '@/lib/api';

export function loadBalanceFromStorage(): Promise<BalancePatch | null> {
  return fetchJsonData<BalancePatch>('balance');
}

export async function saveBalanceToStorage(balance: BalanceConfig): Promise<void> {
  await saveJsonData('balance', balance);
}

export async function clearBalanceStorage(): Promise<void> {
  await saveJsonData('balance', import.meta.env.PROD ? null : {});
}

export function createShippedBalance(): BalanceConfig {
  return mergeBalance(cloneBalance(DEFAULT_BALANCE), shippedBalance);
}

export async function loadMergedBalance(): Promise<BalanceConfig> {
  const loaded = await loadBalanceFromStorage();
  if (import.meta.env.PROD) return mergeBalance(createShippedBalance(), loaded);
  return loaded === null ? createShippedBalance() : mergeBalance(DEFAULT_BALANCE, loaded);
}

export async function loadPresets(): Promise<Record<string, BalancePatch>> {
  const presets = await fetchJsonData<Record<string, BalancePatch>>('presets');
  return presets ?? (import.meta.env.PROD ? { ...shippedPresets } as Record<string, BalancePatch> : {});
}

export async function savePreset(name: string, balance: BalanceConfig): Promise<void> {
  if (!name.trim()) return;
  const presets = await loadPresets();
  presets[name] = balance;
  await saveJsonData('presets', presets);
}

export async function deletePreset(name: string): Promise<void> {
  const presets = await loadPresets();
  delete presets[name];
  await saveJsonData('presets', presets);
}
