/**
 * Cálculo de lucro bar — RF-BAR-06
 */
import { Prisma } from '@prisma/client';
import { calcularLucroBar } from './bar-lucro';

describe('calcularLucroBar', () => {
  it('aplica fórmula (numerário + MBWay) − fundo − despesas', () => {
    const lucro = calcularLucroBar({
      numerarioCaixa: new Prisma.Decimal(327),
      mbwayTotal: new Prisma.Decimal(85),
      despesasTotal: new Prisma.Decimal(35),
      fundoManeio: new Prisma.Decimal(50),
    });
    expect(lucro.toFixed(2)).toBe('327.00');
  });

  it('MBWay e despesas zero', () => {
    const lucro = calcularLucroBar({
      numerarioCaixa: new Prisma.Decimal(100),
      mbwayTotal: new Prisma.Decimal(0),
      despesasTotal: new Prisma.Decimal(0),
      fundoManeio: new Prisma.Decimal(50),
    });
    expect(lucro.toFixed(2)).toBe('50.00');
  });
});
