import { test, expect } from '@playwright/test';

async function loginPresidente(page: import('@playwright/test').Page) {
  await page.goto('/entrar');
  await page.getByLabel('Email').fill('presidente@mcfc.demo');
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();
  await expect(page).toHaveURL(/\/inicio/, { timeout: 20_000 });
  try {
    const confirmar = page.getByRole('button', { name: 'Confirmar contexto' });
    await confirmar.waitFor({ state: 'visible', timeout: 8_000 });
    await confirmar.click();
  } catch {
    /* contexto já definido */
  }
}

/** MCFC-T-E2E-AUD-01 — filtrar trilho e exportar JSON. */
test('MCFC-T-E2E-AUD-01 auditoria filtro e export', async ({ page }) => {
  test.setTimeout(60_000);
  await loginPresidente(page);

  await page.goto('/admin/auditoria');
  await expect(page.getByText('UI-AUD-03')).toBeVisible({ timeout: 15_000 });

  await page.getByTestId('aud-filtro-tipo').fill('org.');
  await page.getByRole('button', { name: 'Filtrar' }).click();

  const downloadPromise = page.waitForEvent('download');
  await page.getByTestId('aud-export-json').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/auditoria-export-.*\.json/);

  await expect(page.getByTestId('aud-export-msg')).toBeVisible({ timeout: 10_000 });
});
