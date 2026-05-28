import { test, expect } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PNG_FIXTURE = path.join(__dirname, 'fixtures/comprovativo-min.png');

/**
 * MCFC-T-E2E-PAG-03 — UC-PAG-02: tesoureiro valida pagamento pendente.
 */
test('MCFC-T-E2E-PAG-03 tesoureiro valida pagamento pendente', async ({ page }) => {
  await page.goto('/entrar');
  await page.getByLabel('Email').fill('tesoureiro@mcfc.demo');
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();

  await expect(page.getByText('UI-AUT-02')).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveURL(/\/inicio/, { timeout: 20_000 });

  const confirmar = page.getByRole('button', { name: 'Confirmar contexto' });
  try {
    await confirmar.waitFor({ state: 'visible', timeout: 10_000 });
    await confirmar.click();
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 20_000 });
  } catch {
    // Contexto já definido.
  }

  await page.goto('/pagamentos/validar');
  await expect(page.getByText('UI-PAG-04')).toBeVisible({ timeout: 15_000 });

  const item = page.getByRole('button', { name: /Sócio Demo/ }).first();
  await expect(item).toBeVisible({ timeout: 15_000 });
  await item.click();

  await page.getByRole('button', { name: 'Validar' }).click();

  await expect(page.getByTestId('pagamento-estado')).toHaveText('Validado', {
    timeout: 20_000,
  });
});

/**
 * MCFC-T-E2E-PAG-01 — PD regista pagamento → tesoureiro valida.
 */
test('MCFC-T-E2E-PAG-01 PD regista pagamento e tesoureiro valida', async ({
  page,
  browser,
}) => {
  await page.goto('/entrar');
  await page.getByLabel('Email').fill('pd@mcfc.demo');
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();
  await expect(page).toHaveURL(/\/inicio/, { timeout: 20_000 });

  try {
    const confirmar = page.getByRole('button', { name: 'Confirmar contexto' });
    await confirmar.waitFor({ state: 'visible', timeout: 8_000 });
    await confirmar.click();
  } catch {
    // ok
  }

  await page.goto('/pd/registar');
  await expect(page.getByText('UI-PAG-03')).toBeVisible({ timeout: 15_000 });

  await page.getByTestId('pagamento-valor').fill('18.00');
  await page.getByTestId('pagamento-referencia').fill('E2E-PAG-01');
  await page.getByTestId('pagamento-comprovativo').setInputFiles(PNG_FIXTURE);
  await page.getByTestId('pagamento-submeter').click();

  await expect(page.getByText('UI-PAG-04')).toBeVisible({ timeout: 20_000 });

  const tesoureiro = await browser.newPage();
  await tesoureiro.goto('/entrar');
  await tesoureiro.getByLabel('Email').fill('tesoureiro@mcfc.demo');
  await tesoureiro.getByRole('button', { name: 'Enviar link de acesso' }).click();
  await expect(tesoureiro).toHaveURL(/\/inicio/, { timeout: 20_000 });

  try {
    const confirmar = tesoureiro.getByRole('button', { name: 'Confirmar contexto' });
    await confirmar.waitFor({ state: 'visible', timeout: 8_000 });
    await confirmar.click();
  } catch {
    // ok
  }

  await tesoureiro.goto('/pagamentos/validar');
  await expect(tesoureiro.getByText('UI-PAG-04')).toBeVisible({ timeout: 15_000 });

  const item = tesoureiro.getByRole('button', { name: /Sócio Demo/ }).first();
  await expect(item).toBeVisible({ timeout: 15_000 });
  await item.click();
  await tesoureiro.getByRole('button', { name: 'Validar' }).click();
  await expect(tesoureiro.getByTestId('pagamento-estado')).toHaveText('Validado', {
    timeout: 15_000,
  });

  await tesoureiro.close();
});

/**
 * MCFC-T-E2E-PAG-02 — entrega numerário PD.
 */
test('MCFC-T-E2E-PAG-02 PD declara e fecha entrega numerário', async ({ page }) => {
  await page.goto('/entrar');
  await page.getByLabel('Email').fill('pd@mcfc.demo');
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();
  await expect(page).toHaveURL(/\/inicio/, { timeout: 20_000 });

  try {
    const confirmar = page.getByRole('button', { name: 'Confirmar contexto' });
    await confirmar.waitFor({ state: 'visible', timeout: 8_000 });
    await confirmar.click();
    await confirmar.waitFor({ state: 'hidden', timeout: 5_000 });
  } catch {
    // ok — contexto já definido ou selector ausente
  }

  await page.goto('/pagamentos/entregas');
  await expect(page.getByText('UI-PAG-06')).toBeVisible({ timeout: 15_000 });

  const checkbox = page.locator('[data-testid^="entrega-check-"]').first();
  await expect(checkbox).toBeVisible({ timeout: 15_000 });
  await checkbox.check();

  await page.getByTestId('entrega-declarar').click();

  const entrega = page.locator('[data-testid^="entrega-item-"]').first();
  await expect(entrega).toBeVisible({ timeout: 15_000 });

  await page.locator('[data-testid^="entrega-fechar-"]').first().click();

  await expect(entrega.getByText('entregue')).toBeVisible({ timeout: 15_000 });
});
