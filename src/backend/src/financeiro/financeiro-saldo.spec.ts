/**
 * MCFC-T-UNT-FIN-01 — regras débito/crédito e coerência categoria/sentido.
 */
import { Prisma, SentidoFinanceiro, TipoCategoriaFinanceira } from '@prisma/client';
import {
  calcularSaldoConta,
  impactoSaldo,
  validarCoerenciaSentidoCategoria,
  validarMontantePositivo,
} from './financeiro-saldo';

describe('financeiro-saldo (MCFC-T-UNT-FIN-01)', () => {
  it('rejeita montante zero ou negativo', () => {
    expect(() => validarMontantePositivo(new Prisma.Decimal(0))).toThrow();
    expect(() => validarMontantePositivo(new Prisma.Decimal(-1))).toThrow();
    expect(() =>
      validarMontantePositivo(new Prisma.Decimal('10.50')),
    ).not.toThrow();
  });

  it('impacto saldo: receita positiva, despesa negativa', () => {
    const m = new Prisma.Decimal('25.00');
    expect(impactoSaldo(SentidoFinanceiro.receita, m).toString()).toBe('25');
    expect(impactoSaldo(SentidoFinanceiro.despesa, m).toString()).toBe('-25');
  });

  it('exige coerência entre sentido e tipo de categoria', () => {
    expect(() =>
      validarCoerenciaSentidoCategoria(
        SentidoFinanceiro.receita,
        TipoCategoriaFinanceira.despesa,
      ),
    ).toThrow();
    expect(() =>
      validarCoerenciaSentidoCategoria(
        SentidoFinanceiro.receita,
        TipoCategoriaFinanceira.receita,
      ),
    ).not.toThrow();
  });

  it('saldo só considera lançamentos confirmados', () => {
    const saldo = calcularSaldoConta([
      {
        montante: new Prisma.Decimal(10),
        sentido: SentidoFinanceiro.receita,
        estadoCicloSlug: 'confirmado',
      },
      {
        montante: new Prisma.Decimal(3),
        sentido: SentidoFinanceiro.despesa,
        estadoCicloSlug: 'confirmado',
      },
      {
        montante: new Prisma.Decimal(100),
        sentido: SentidoFinanceiro.receita,
        estadoCicloSlug: 'pendente',
      },
    ]);
    expect(saldo.toString()).toBe('7');
  });
});
