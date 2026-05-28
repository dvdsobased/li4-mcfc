import { Prisma } from '@prisma/client';

/** Lucro = (numerário + Σ MBWay) − fundo − despesas — RF-BAR-06 */
export function calcularLucroBar(params: {
  numerarioCaixa: Prisma.Decimal;
  mbwayTotal: Prisma.Decimal;
  fundoManeio: Prisma.Decimal;
  despesasTotal: Prisma.Decimal;
}): Prisma.Decimal {
  return params.numerarioCaixa
    .add(params.mbwayTotal)
    .sub(params.fundoManeio)
    .sub(params.despesasTotal);
}
