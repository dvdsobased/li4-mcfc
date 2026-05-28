import { describe, expect, it } from 'vitest';
import { filterNavByCapabilities, preferMobileShell } from '@/lib/nav-mestre';

describe('nav-mestre', () => {
  it('filtra Validar para tesoureiro e não para treinador', () => {
    const tesoureiro = filterNavByCapabilities([
      'auth.sessao.ler',
      'pag.pagamento.validar',
      'pag.pagamento.listar',
    ]);
    const rotasT = tesoureiro.flatMap((g) => g.items.map((i) => i.rota));
    expect(rotasT).toContain('/pagamentos/validar');

    const treinador = filterNavByCapabilities([
      'auth.sessao.ler',
      'campo.evento.listar',
    ]);
    const rotasTr = treinador.flatMap((g) => g.items.map((i) => i.rota));
    expect(rotasTr).not.toContain('/pagamentos/validar');
    expect(rotasTr).toContain('/campo/eventos');
  });

  it('preferMobileShell quando só campo', () => {
    expect(
      preferMobileShell(['campo.evento.listar', 'auth.sessao.ler']),
    ).toBe(true);
    expect(
      preferMobileShell(['campo.evento.listar', 'pag.pagamento.validar']),
    ).toBe(false);
  });
});
