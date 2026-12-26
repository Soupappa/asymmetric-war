import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1600, height: 1000 } });

test('plays the five rookie missions end to end', async ({ page }) => {
  await page.goto('http://127.0.0.1:8083/');
  await page.getByRole('button', { name: 'SKIP PROLOGUE' }).click();

  await page.getByRole('button', { name: /ROOKIE CAMPAIGN/ }).click();
  const firstMission = page.getByRole('button', { name: /PREMIER FEU/ });
  const secondMission = page.getByRole('button', { name: /LE BOUCLIER/ });
  await expect(firstMission).toBeEnabled();
  await expect(secondMission).toBeDisabled();
  await firstMission.click();

  await expect(page.getByRole('heading', { name: 'PREMIER FEU' })).toBeVisible();
  await page.getByRole('button', { name: /ENTRER SUR LE TERRAIN/ }).click();
  await expect(page.getByText('1. COMMANDE UNE FRAPPE')).toBeVisible();
  await page.getByTitle(/Order .* strikes/).click();
  await expect(page.getByText('3. AUTORISE LE TIR')).toBeVisible({ timeout: 8_000 });
  await page.getByTitle('Fire one strike').click();
  await expect(page.getByText('LEÇON ACQUISE')).toBeVisible({ timeout: 12_000 });

  await page.getByRole('button', { name: /MISSION SUIVANTE/ }).click();
  await expect(page.getByRole('heading', { name: 'LE BOUCLIER' })).toBeVisible();
  await page.getByRole('button', { name: /ENTRER SUR LE TERRAIN/ }).click();
  await expect(page.getByText('1. DÉPLOIE LE BOUCLIER')).toBeVisible();
  await page.getByTitle('Buy a Patriot battery and its interceptors').click();
  await expect(page.getByText('LEÇON ACQUISE')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/Cinq menaces, cinq interceptions/)).toBeVisible();

  await page.getByRole('button', { name: /MISSION SUIVANTE/ }).click();
  await expect(page.getByRole('heading', { name: 'LE PRIX DU FEU' })).toBeVisible();
  await page.getByRole('button', { name: /ENTRER SUR LE TERRAIN/ }).click();
  await page.getByTitle(/Treasury bonds/).click();
  await page.getByTitle(/Public tax/).click();
  for (let target = 0; target < 2; target += 1) {
    await page.getByTitle(/Order .* strikes/).click();
    await expect(page.getByTitle('Fire one strike')).toBeEnabled({ timeout: 8_000 });
    await page.getByTitle('Fire one strike').click();
    if (target === 0) await expect(page.getByText(/BASES 1\/2/)).toBeVisible({ timeout: 12_000 });
  }
  await expect(page.getByText('LEÇON ACQUISE')).toBeVisible({ timeout: 12_000 });

  await page.getByRole('button', { name: /MISSION SUIVANTE/ }).click();
  await expect(page.getByRole('heading', { name: 'VOIR AVANT DE FRAPPER' })).toBeVisible();
  await page.getByRole('button', { name: /ENTRER SUR LE TERRAIN/ }).click();
  await page.getByRole('button', { name: '2x', exact: true }).click();
  await page.getByTitle('Build a radar and extend the visible battlefield').click();
  await page.getByTitle(/Reveal hidden bases/).click();
  await page.getByTitle(/Order .* strikes/).click();
  await expect(page.getByTitle('Fire one strike')).toBeEnabled({ timeout: 8_000 });
  await page.getByTitle('Fire one strike').click();
  await expect(page.getByText('LEÇON ACQUISE')).toBeVisible({ timeout: 15_000 });

  await page.getByRole('button', { name: /MISSION SUIVANTE/ }).click();
  await expect(page.getByRole('heading', { name: 'ÉPREUVE DU FEU' })).toBeVisible();
  await page.getByRole('button', { name: /ENTRER SUR LE TERRAIN/ }).click();
  await page.getByRole('button', { name: '2x', exact: true }).click();
  await page.getByRole('button', { name: /Precision Guidance/ }).click();
  await expect(page.getByText('3. PRÉPARE L’OPÉRATION')).toBeVisible({ timeout: 10_000 });
  await page.getByTitle(/Treasury bonds/).click();
  await page.getByTitle('Buy a Patriot battery and its interceptors').click();
  await page.getByTitle('Buy a Patriot battery and its interceptors').click();
  await page.getByTitle('Build a radar and extend the visible battlefield').click();
  await expect(page.getByText('4. DÉCLENCHE LA CRISE')).toBeVisible();
  await page.getByTitle(/Reveal hidden bases/).click();
  await page.getByTitle('Fire one strike').click();
  await page.getByTitle('Fire one strike').click();
  await page.getByTitle('Fire one strike').click();
  await expect(page.getByText(/BASES 2\/3/)).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTitle(/Reveal hidden bases/)).toBeEnabled({ timeout: 15_000 });
  await page.getByTitle(/Reveal hidden bases/).click();
  await page.getByTitle(/Order .* strikes/).click();
  await expect(page.getByTitle('Fire one strike')).toBeEnabled({ timeout: 10_000 });
  await page.getByTitle('Fire one strike').click();
  await expect(page.getByText('LEÇON ACQUISE')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/Trois bases détruites/)).toBeVisible();
});
