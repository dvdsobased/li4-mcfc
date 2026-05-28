import { test, expect } from '@playwright/test';

async function loginComContexto(
  page: import('@playwright/test').Page,
  email: string,
) {
  await page.goto('/entrar');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();
  await expect(page.getByText('UI-AUT-02')).toBeVisible({ timeout: 20_000 });
  await expect(page).toHaveURL(/\/inicio/, { timeout: 20_000 });

  const confirmar = page.getByRole('button', { name: 'Confirmar contexto' });
  try {
    await confirmar.waitFor({ state: 'visible', timeout: 10_000 });
    await confirmar.click();
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 20_000 });
  } catch {
    // Contexto já persistido — sem modal obrigatório.
  }

  await expect(page.getByText('UI-SHL-01')).toBeVisible({ timeout: 15_000 });
}

/**
 * MCFC-T-E2E-SHL-01 — login → contexto → navegação entre áreas.
 */
test('MCFC-T-E2E-SHL-01 presidente navega início e pagamentos', async ({ page }) => {
  test.setTimeout(60_000);
  await loginComContexto(page, 'presidente@mcfc.demo');

  await page.getByTestId('nav-pagamentos-validar').click();
  await expect(page.getByText('UI-PAG-04')).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveURL(/\/pagamentos\/validar/);

  await page
    .getByRole('navigation', { name: 'Navegação principal' })
    .getByRole('link', { name: 'Painel resumo' })
    .click();
  await expect(page.getByText('UI-SHL-01')).toBeVisible();
  await expect(page).toHaveURL(/\/inicio/);
});

test('MCFC-T-E2E-SHL-01 treinador navega início e campo', async ({ page }) => {
  test.setTimeout(60_000);
  await loginComContexto(page, 'treinador@mcfc.demo');

  await page.getByTestId('nav-campo-eventos').click();
  await expect(page.getByText('UI-OPC-01')).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveURL(/\/campo\/eventos/);
});
