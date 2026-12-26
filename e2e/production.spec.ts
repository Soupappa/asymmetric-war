import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 1600, height: 1000 } });
test.skip(!process.env.ASYMWAR_PREVIEW_URL, 'Requires the static production build');
test.describe.configure({ timeout: 45_000 });

async function openBalancePanel(page: Page) {
  const clearanceCode = process.env.ASYMWAR_BALANCE_CODE;
  expect(clearanceCode, 'Supply the local balance-panel clearance code').toBeTruthy();
  await page.getByRole('button', { name: 'Open balance controls' }).click();
  await page.getByLabel('Clearance code').fill(clearanceCode!);
  await page.getByRole('button', { name: 'UNLOCK' }).click();
}

async function readParameter(page: Page, path: string, value: string) {
  await page.getByPlaceholder('Search parameter...').fill(path);
  await expect(page.getByRole('spinbutton', { name: path, exact: true })).toHaveValue(value);
}

test('ships the calibrated Black Hole and injects a preset from the static build', async ({ page }) => {
  const dataRequests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/data/')) dataRequests.push(request.url());
  });
  await page.addInitScript(() => {
    localStorage.setItem('asymmetric-war-tutorial-seen', '1');
    localStorage.setItem('asymmetric-war.music-enabled', 'false');
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'SKIP PROLOGUE' }).click();
  await page.getByRole('button', { name: /SCÉNARIOS/ }).click();
  await page.getByRole('button', { name: /Le Trou Noir/ }).click();
  await page.getByRole('button', { name: /SKIP BRIEFING/ }).click();

  const header = page.getByRole('banner');
  await expect(header.getByText('late — T0')).toBeVisible();
  await openBalancePanel(page);
  await page.getByRole('button', { name: /Params/ }).click();
  await readParameter(page, 'global.militaryBaseCount', '35');
  await readParameter(page, 'coalition.initial.strikePower', '0.5');
  await readParameter(page, 'coalition.patriots.minInterceptorReloadTicks', '1');
  await readParameter(page, 'simulation.production.minStrikeProductionTicks', '1');
  await page.getByRole('button', { name: 'Close balance controls' }).click();

  await header.getByRole('button', { name: 'observer' }).click();
  await header.getByRole('button', { name: '10x' }).click();
  await header.getByRole('button', { name: /RUN/ }).click();
  await expect(header.getByText(/— T[1-9]\d/)).toBeVisible();
  await header.getByRole('button', { name: /PAUSE/ }).click();

  await openBalancePanel(page);
  await page.getByRole('button', { name: /Scenarios & Presets/ }).click();
  const tacticalPreset = page.getByRole('group', { name: 'Duel tactique', exact: true });
  await tacticalPreset.getByRole('button', { name: 'Load', exact: true }).click();
  await page.getByRole('button', { name: /Inject & Restart/ }).click();
  await expect(header.getByText('early — T0')).toBeVisible();
  const patriot = page.getByTitle('Buy a Patriot battery and its interceptors');
  await expect(patriot).toContainText('Patriot 3');
  await expect(header.getByRole('button', { name: '10x' })).toHaveClass(/border-primary/);
  await expect(header.getByRole('button', { name: 'observer' })).toHaveClass(/border-primary/);

  await page.reload();
  await page.getByRole('button', { name: 'SKIP PROLOGUE' }).click();
  await page.getByRole('button', { name: /ESCARMOUCHE/ }).click();
  await page.getByRole('button', { name: /SKIP BRIEFING/ }).click();
  await expect(patriot).toContainText('Patriot 3');
  expect(dataRequests).toEqual([]);
});
