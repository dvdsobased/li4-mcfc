import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class RetentionService {
  constructor(private readonly prisma: PrismaService) {}

  async executarJob(): Promise<{ execucao_id: string; categorias: unknown[] }> {
    const politicas = await this.prisma.politicaRetencao.findMany({
      where: { activo: true },
    });

    const categorias: Array<{
      categoria_slug: string;
      candidatos: number;
      accao: string;
    }> = [];

    for (const p of politicas) {
      const candidatos = await this.contarCandidatos(p.categoriaSlug);
      categorias.push({
        categoria_slug: p.categoriaSlug,
        candidatos,
        accao: p.accaoFim,
      });
    }

    const execucao = await this.prisma.execucaoRetencao.create({
      data: {
        categoriasJson: categorias,
        totaisJson: {
          total_candidatos: categorias.reduce((s, c) => s + c.candidatos, 0),
        },
      },
    });

    return { execucao_id: execucao.id, categorias };
  }

  private async contarCandidatos(categoriaSlug: string): Promise<number> {
    switch (categoriaSlug) {
      case 'comunicacoes_operacionais':
        return 0;
      case 'menores_pos_saida':
        return this.prisma.pessoa.count({
          where: {
            dataNascimento: { not: null },
            nome: { contains: '[anonimizado]' },
          },
        });
      case 'logs_auditoria':
        return this.prisma.eventoAuditoria.count();
      default:
        return 0;
    }
  }
}
