import { test, expect } from '@playwright/test';
import { EVENTO_JOGO_SEED_ID } from '../src/lib/mcfc-contexto';

/**
 * MCFC-T-E2E-OPC-02 — treinador publica convocatória → EE confirma.
 */
test('MCFC-T-E2E-OPC-02 convocatória e confirmação EE', async ({ page }) => {
  test.setTimeout(90_000);

  await page.goto('/entrar');
  await page.getByLabel('Email').fill('treinador@mcfc.demo');
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();
  await expect(page).toHaveURL(/\/inicio/, { timeout: 20_000 });

  const modal = page.getByRole('dialog');
  if (await modal.isVisible().catch(() => false)) {
    await modal.getByRole('button', { name: 'Confirmar contexto' }).click();
  }

  await page.goto(`/campo/eventos/${EVENTO_JOGO_SEED_ID}/convocatoria`);
  await expect(page.getByTestId('convocatoria-pagina')).toBeVisible({
    timeout: 15_000,
  });

  const publicarBtn = page.getByTestId('publicar-convocatoria');
  const label = (await publicarBtn.textContent()) ?? '';
  if (label.includes('Publicar')) {
    await publicarBtn.click();
  }
  await expect(publicarBtn).toHaveText(/Publicada/, {
    timeout: 15_000,
  });

  await page.goto('/entrar');
  await page.getByLabel('Email').fill('encarregado@mcfc.demo');
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();
  await expect(page).toHaveURL(/\/inicio/, { timeout: 20_000 });

  if (await modal.isVisible().catch(() => false)) {
    await modal.getByRole('button', { name: 'Confirmar contexto' }).click();
  }

  await page.goto(`/campo/eventos/${EVENTO_JOGO_SEED_ID}/confirmacoes`);
  await expect(page.getByTestId('confirmacoes-pagina')).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByRole('heading', { name: 'Confirmação' })).toBeVisible({
    timeout: 15_000,
  });
  const confirmBtn = page.getByTestId('confirmar-disponivel');
  if (await confirmBtn.isEnabled()) {
    await confirmBtn.click();
  }
  await expect(page.getByTestId('confirmacao-ok')).toBeVisible({ timeout: 15_000 });
});
