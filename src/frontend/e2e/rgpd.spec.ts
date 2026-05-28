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

/** MCFC-T-E2E-RGP-01 */
test('MCFC-T-E2E-RGP-01 pedido RGPD e exportação', async ({ page }) => {
  test.setTimeout(90_000);
  await loginPresidente(page);

  await page.goto('/privacidade/pedido');
  await expect(page.getByText('UI-RGP-01')).toBeVisible();
  await page.getByTestId('rgp-submeter-pedido').click();
  await expect(page.getByText('UI-RGP-02')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('rgp-exportacao-estado')).toContainText(/concluida|em_processamento/, {
    timeout: 30_000,
  });
});
