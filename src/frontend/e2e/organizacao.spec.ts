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
    /* contexto já definido */
  }
}

/**
 * MCFC-T-E2E-ORG-01 — atribuir papel → capability reflecte no menu.
 */
test('MCFC-T-E2E-ORG-01 presidente vê organização e visão global', async ({ page }) => {
  test.setTimeout(60_000);
  await loginComContexto(page, 'presidente@mcfc.demo');

  await page
    .getByRole('navigation', { name: 'Navegação principal' })
    .getByRole('link', { name: 'Visão global' })
    .click();
  await expect(page.getByText('UI-ORG-05')).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveURL(/\/organizacao\/visao-global/);

  await page
    .getByRole('navigation', { name: 'Navegação principal' })
    .getByRole('link', { name: 'Atribuições' })
    .click();
  await expect(page.getByText('UI-ORG-02')).toBeVisible({ timeout: 15_000 });
});
