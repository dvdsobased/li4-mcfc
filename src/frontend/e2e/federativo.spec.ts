import { test, expect } from '@playwright/test';

async function loginPresidente(page: import('@playwright/test').Page) {
  await page.goto('/entrar');
  await page.getByLabel('Email').fill('presidente@mcfc.demo');
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();
  await expect(page).toHaveURL(/\/inicio/, { timeout: 20_000 });
  const confirmar = page.getByRole('button', { name: 'Confirmar contexto' });
  try {
    await confirmar.waitFor({ state: 'visible', timeout: 8_000 });
    await confirmar.click();
  } catch {
    /* já definido */
  }
}

/** MCFC-T-E2E-FED-01 */
test('MCFC-T-E2E-FED-01 inscrições e export CSV portal', async ({ page }) => {
  test.setTimeout(60_000);
  await loginPresidente(page);

  await page.goto('/federativo/inscricoes');
  await expect(page.getByText('UI-FED-01')).toBeVisible();
  await expect(page.getByTestId('fed-inscricoes-lista')).toBeVisible();

  await page.goto('/federativo/exportacoes/portal');
  await expect(page.getByText('UI-FED-02')).toBeVisible();
  await page.getByTestId('fed-exportar-portal').click();
  await expect(page.getByTestId('fed-export-result')).toContainText('pronto', {
    timeout: 15_000,
  });
});
