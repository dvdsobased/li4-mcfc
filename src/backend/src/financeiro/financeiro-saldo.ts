import { BadRequestException } from '@nestjs/common';
import { Prisma, SentidoFinanceiro, TipoCategoriaFinanceira } from '@prisma/client';

/** Impacto algebrico no saldo da conta corrente (positivo = crédito ao devedor). */
export function impactoSaldo(
  sentido: SentidoFinanceiro,
  montante: Prisma.Decimal,
): Prisma.Decimal {
  return sentido === SentidoFinanceiro.receita ? montante : montante.neg();
}

export function validarMontantePositivo(montante: Prisma.Decimal): void {
  if (montante.lte(0)) {
    throw new BadRequestException({
      codigo: 'VALIDATION',
      mensagem: 'montante deve ser positivo.',
    });
  }
}

export function validarCoerenciaSentidoCategoria(
  sentido: SentidoFinanceiro,
  tipoCategoria: TipoCategoriaFinanceira,
): void {
  if (sentido !== tipoCategoria) {
    throw new BadRequestException({
      codigo: 'VALIDATION',
      mensagem: `sentido ${sentido} incompatível com categoria tipo ${tipoCategoria}.`,
    });
  }
}

export function calcularSaldoConta(
  lancamentos: ReadonlyArray<{
    montante: Prisma.Decimal;
    sentido: SentidoFinanceiro;
    estadoCicloSlug: string;
  }>,
): Prisma.Decimal {
  return lancamentos.reduce((acc, l) => {
    if (l.estadoCicloSlug !== 'confirmado') {
      return acc;
    }
    return acc.add(impactoSaldo(l.sentido, l.montante));
  }, new Prisma.Decimal(0));
}
