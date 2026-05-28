import { test, expect } from '@playwright/test';
import { LANC_PENDENTE_SEED_ID } from '../src/lib/mcfc-contexto';

async function loginTesoureiro(page: import('@playwright/test').Page) {
  await page.goto('/entrar');
  await page.getByLabel('Email').fill('tesoureiro@mcfc.demo');
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();
  await expect(page).toHaveURL(/\/inicio/, { timeout: 20_000 });
  try {
    const confirmar = page.getByRole('button', { name: 'Confirmar contexto' });
    await confirmar.waitFor({ state: 'visible', timeout: 8_000 });
    await confirmar.click();
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 20_000 });
  } catch {
    // contexto já definido
  }
}

/**
 * MCFC-T-E2E-FIN-01 — validar lançamento → exportar TOC.
 */
test('MCFC-T-E2E-FIN-01 fluxo finanças tesoureiro', async ({ page }) => {
  await loginTesoureiro(page);

  await page.goto(`/financas/lancamentos/${LANC_PENDENTE_SEED_ID}/validar`);
  await expect(page.getByText('UI-FIN-04')).toBeVisible({ timeout: 15_000 });
  await page.getByTestId('fin-validar-lancamento').click();
  await expect(page).toHaveURL(/\/financas\/lancamentos/, { timeout: 15_000 });
  await expect(page.getByText('UI-FIN-03')).toBeVisible({ timeout: 15_000 });

  await page.goto('/financas/exportacoes/toc');
  await expect(page.getByText('UI-FIN-07')).toBeVisible();
  await page.getByTestId('fin-exportar-toc').click();
  await expect(page.getByTestId('fin-export-result')).toContainText('/uploads/exports/toc/', {
    timeout: 15_000,
  });
});
