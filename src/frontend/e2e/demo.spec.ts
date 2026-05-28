import { test, expect } from '@playwright/test';

async function login(page: import('@playwright/test').Page, email: string) {
  await page.goto('/entrar');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();
  await expect(page).toHaveURL(/\/inicio/, { timeout: 25_000 });
  try {
    await page.getByRole('button', { name: 'Confirmar contexto' }).click({ timeout: 8_000 });
  } catch {
    /* ok */
  }
}

/** MCFC-T-E2E-DEMO-01 — sub-cenários (particionado <90s cada). */
test.describe('MCFC-T-E2E-DEMO-01', () => {
  test('DEMO-01a auth e shell presidente', async ({ page }) => {
    await login(page, 'presidente@mcfc.demo');
    await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible();
  });

  test('DEMO-01b pagamentos tesoureiro', async ({ page }) => {
    await login(page, 'tesoureiro@mcfc.demo');
    await page.goto('/pagamentos/validar');
    await expect(page.getByText('UI-PAG-04')).toBeVisible({ timeout: 15_000 });
  });

  test('DEMO-01c campo treinador', async ({ page }) => {
    await login(page, 'treinador@mcfc.demo');
    await page.goto('/campo/eventos');
    await expect(page.getByText('UI-OPC-01')).toBeVisible({ timeout: 15_000 });
  });

  test('DEMO-01d finanças relatório AG', async ({ page }) => {
    await login(page, 'presidente@mcfc.demo');
    await page.goto('/financas/relatorios/ag');
    await expect(page.getByTestId('fin-relatorio-ag')).toBeVisible({ timeout: 15_000 });
  });

  test('DEMO-01e auditoria e backups', async ({ page }) => {
    await login(page, 'presidente@mcfc.demo');
    await page.goto('/admin/backups');
    await expect(page.getByTestId('backups-estado')).toBeVisible({ timeout: 15_000 });
    await page.goto('/comunicacoes');
    await expect(page.getByText('UI-COM-01')).toBeVisible();
  });
});
