import { test, expect } from '@playwright/test';

const EVENTO_TREINO_ID = '77777777-7777-4777-8777-777777777777';
const ATLETA_1_NOME = 'João Silva';

/**
 * MCFC-T-E2E-OPC-01 — UC-OPC-01: treinador marca presenças.
 * @see docs/etapa2/17.estrategia-testes.md §4
 */
test('MCFC-T-E2E-OPC-01 treinador marca presenças', async ({ page }) => {
  test.setTimeout(60_000);

  await page.goto('/entrar');
  await page.getByLabel('Email').fill('treinador@mcfc.demo');
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();

  await expect(page.getByText('UI-AUT-02')).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveURL(/\/inicio/, { timeout: 20_000 });

  const modal = page.getByRole('dialog');
  if (await modal.isVisible().catch(() => false)) {
    await modal.getByRole('button', { name: 'Confirmar contexto' }).click();
    await expect(modal).toBeHidden({ timeout: 10_000 });
  }

  await page.goto(`/campo/eventos/${EVENTO_TREINO_ID}/presencas`);
  await expect(page.getByText('UI-OPC-04')).toBeVisible({ timeout: 20_000 });

  const linha = page.getByTestId(/presenca-atleta-/).filter({ hasText: ATLETA_1_NOME });
  await expect(linha).toBeVisible({ timeout: 20_000 });
  await linha.getByRole('button', { name: 'Presente' }).click();

  await page.getByTestId('guardar-presencas').click();
  await expect(page.getByTestId('guardar-presencas')).toHaveText(/Guardado/, {
    timeout: 15_000,
  });

  await page.reload();
  await expect(linha.getByText('Presente')).toBeVisible({ timeout: 15_000 });
});
