import { test, expect } from '@playwright/test';

async function login(
  page: import('@playwright/test').Page,
  email: string,
) {
  await page.goto('/entrar');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();
  await expect(page).toHaveURL(/\/inicio/, { timeout: 30_000 });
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
 * MCFC-T-E2E-BAR-01 — abrir → despesa → MBWay → fechar → aparece em FIN
 */
test('MCFC-T-E2E-BAR-01 fluxo bar até conciliação', async ({ page }) => {
  test.setTimeout(120_000);

  await login(page, 'operador@mcfc.demo');

  await page.goto('/bar/sessoes');
  await expect(page.getByText('UI-BAR-01')).toBeVisible({ timeout: 20_000 });

  const abrir = page.getByTestId('bar-abrir-sessao');
  if (await abrir.isVisible()) {
    await abrir.click();
    await expect(page.getByText('UI-BAR-02')).toBeVisible({ timeout: 20_000 });
  } else {
    await page.locator('a[href^="/bar/sessoes/"]').first().click();
    await expect(page.getByText('UI-BAR-02')).toBeVisible({ timeout: 20_000 });
  }

  await page.getByTestId('bar-registar-despesa').click();
  await expect(page.getByTestId('bar-despesas-list')).toContainText('Despesa demo', {
    timeout: 15_000,
  });

  await page.getByRole('link', { name: 'MBWay' }).click();
  await expect(page.getByText('UI-BAR-04')).toBeVisible();
  await page.getByTestId('bar-mbway-submit').click();
  await expect(page.getByText('UI-BAR-03')).toBeVisible({ timeout: 20_000 });

  await page.getByTestId('bar-fechar-submit').click();
  await expect(page.getByTestId('bar-fecho-sucesso')).toBeVisible({ timeout: 20_000 });

  await login(page, 'tesoureiro@mcfc.demo');
  await page.goto('/financas/conciliacao');
  await expect(page.getByText('UI-FIN-05')).toBeVisible({ timeout: 20_000 });
  await expect(
    page.getByText(/numerario_bar|compromisso_mbway_bar|Bar/i).first(),
  ).toBeVisible({ timeout: 20_000 });
});
