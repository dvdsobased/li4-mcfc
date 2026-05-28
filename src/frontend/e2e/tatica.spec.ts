import { test, expect } from '@playwright/test';

const EVENTO_TREINO_ID = '77777777-7777-4777-8777-777777777777';

async function loginTreinador(page: import('@playwright/test').Page) {
  await page.goto('/entrar');
  await page.getByLabel('Email').fill('treinador@mcfc.demo');
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();
  await expect(page).toHaveURL(/\/inicio/, { timeout: 20_000 });
  const confirmar = page.getByRole('button', { name: 'Confirmar contexto' });
  try {
    await confirmar.waitFor({ state: 'visible', timeout: 10_000 });
    await confirmar.click();
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 15_000 });
  } catch {
    /* ok */
  }
}

/** MCFC-T-E2E-TRN-01 */
test('MCFC-T-E2E-TRN-01 criar esquema com peça no canvas', async ({ page }) => {
  test.setTimeout(90_000);
  await loginTreinador(page);
  await page.goto('/tatica/esquemas/novo/editar', { waitUntil: 'networkidle' });
  await expect(page.getByText('UI-TRN-02')).toBeVisible({ timeout: 15_000 });
  await page.getByPlaceholder('Título').fill('E2E Saída de bola');
  const canvas = page.getByTestId('tactical-canvas');
  await expect(page.getByTestId('palette-jogador_proprio')).toBeVisible({ timeout: 15_000 });
  await page.getByTestId('palette-jogador_proprio').click({ force: true });
  const box = await canvas.locator('svg').boundingBox();
  if (!box) throw new Error('canvas não visível');
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await page.getByTestId('guardar-esquema').click();
  await expect(page).toHaveURL(/\/tatica\/esquemas\/(?!novo)/, { timeout: 15_000 });
});

/** MCFC-T-E2E-TRN-02 */
test('MCFC-T-E2E-TRN-02 anexar exercício a treino', async ({ page }) => {
  test.setTimeout(90_000);
  await loginTreinador(page);
  await page.goto('/tatica/exercicios/novo/editar', { waitUntil: 'networkidle' });
  await page.getByPlaceholder('Título').fill('E2E Rondo');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await page.goto(`/campo/eventos/${EVENTO_TREINO_ID}/exercicios`, {
    waitUntil: 'networkidle',
  });
  await expect(page.getByText('UI-OPC-06')).toBeVisible();
  await page.locator('select').selectOption({ index: 1 });
  await page.getByTestId('anexar-exercicio').click();
  await expect(page.locator('ul li').filter({ hasText: 'E2E Rondo' }).first()).toBeVisible();
});
