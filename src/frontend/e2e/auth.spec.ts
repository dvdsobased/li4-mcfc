import { test, expect } from '@playwright/test';

/**
 * MCFC-T-E2E-AUT-01 — UC-PES-01: magic link + contexto + início.
 * @see docs/etapa2/17.estrategia-testes.md §4
 */
test('MCFC-T-E2E-AUT-01 fluxo entrar e contexto', async ({ page }) => {
  await page.goto('/entrar');
  await expect(page.getByText('UI-AUT-01')).toBeVisible({ timeout: 10_000 });

  await page.getByLabel('Email').fill('presidente@mcfc.demo');
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();

  await expect(page.getByText('UI-AUT-02', { exact: true })).toBeVisible({
    timeout: 20_000,
  });
});

test('MCFC-T-E2E-AUT-02 verificação de email', async ({ page }) => {
  await page.goto('/entrar/verificar');
  await expect(page.getByText('UI-AUT-02')).toBeVisible({ timeout: 10_000 });
});
