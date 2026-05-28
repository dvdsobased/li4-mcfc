import { test, expect } from '@playwright/test';

async function loginPresidente(page: import('@playwright/test').Page) {
  await page.goto('/entrar');
  await page.getByLabel('Email').fill('presidente@mcfc.demo');
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();
  await expect(page).toHaveURL(/\/inicio/, { timeout: 20_000 });
  const confirmar = page.getByRole('button', { name: 'Confirmar contexto' });
  try {
    await confirmar.waitFor({ state: 'visible', timeout: 10_000 });
    await confirmar.click();
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 15_000 });
  } catch {
    /* contexto já definido */
  }
}

/** MCFC-T-E2E-CFG-01 */
test('MCFC-T-E2E-CFG-01 presidente edita configuração instância', async ({ page }) => {
  test.setTimeout(60_000);
  await loginPresidente(page);
  await page.goto('/admin/instancia', { waitUntil: 'networkidle' });
  await expect(page.getByText('UI-CFG-01')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Guardado.')).toBeVisible({ timeout: 10_000 });
});
