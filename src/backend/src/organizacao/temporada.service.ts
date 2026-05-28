import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PoliticaRollover, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../auditoria/audit.service';
import { TemporadaAbrirDto } from './dto/temporada-abrir.dto';

const SIMULACAO_TTL_MS = 30 * 60 * 1000;

@Injectable()
export class TemporadaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listar() {
    const rows = await this.prisma.temporada.findMany({
      orderBy: { dataInicio: 'desc' },
    });
    return rows.map((t) => ({
      id: t.id,
      nome: t.nome,
      data_inicio: t.dataInicio.toISOString().slice(0, 10),
      data_fim: t.dataFim?.toISOString().slice(0, 10) ?? null,
      activa: t.activa,
      estado: t.estado,
    }));
  }

  async simularAbertura(actorId: string, dto: TemporadaAbrirDto) {
    const activa = await this.prisma.temporada.findFirst({
      where: { activa: true },
    });
    if (!activa) {
      throw new BadRequestException({
        codigo: 'BAD_REQUEST',
        mensagem: 'Não existe temporada activa para rollover.',
      });
    }

    const politicas = await this.prisma.politicaRolloverDominio.findMany();
    const planteisOrigem = await this.prisma.plantel.count({
      where: { temporadaId: activa.id },
    });

    const resumo = {
      temporada_origem: { id: activa.id, nome: activa.nome },
      temporada_nova: {
        nome: dto.nome,
        data_inicio: dto.data_inicio,
        data_fim: dto.data_fim ?? null,
      },
      politicas: politicas.map((p) => ({
        dominio: p.dominio,
        politica: p.politicaDefault,
      })),
      accoes_previstas: {
        planteis_copiados: planteisOrigem,
        eventos_campo: 0,
        atribuicoes_herdadas: true,
      },
      aviso:
        'Execução encerra a temporada actual e activa a nova. Requer simulacao_id válido.',
    };

    const expiresAt = new Date(Date.now() + SIMULACAO_TTL_MS);
    const sim = await this.prisma.aberturaTemporadaSimulacao.create({
      data: {
        actorId,
        payload: resumo as unknown as Prisma.InputJsonValue,
        expiresAt,
      },
    });

    return {
      simulacao_id: sim.id,
      expira_em: expiresAt.toISOString(),
      resumo,
    };
  }

  async executarAbertura(actorId: string, dto: TemporadaAbrirDto) {
    if (!dto.simulacao_id) {
      throw new BadRequestException({
        codigo: 'DRY_RUN_REQUIRED',
        mensagem: 'É obrigatório executar POST /temporadas/abrir/dry-run antes de abrir.',
      });
    }

    const sim = await this.prisma.aberturaTemporadaSimulacao.findUnique({
      where: { id: dto.simulacao_id },
    });
    if (!sim || sim.consumida || sim.actorId !== actorId || sim.expiresAt < new Date()) {
      throw new BadRequestException({
        codigo: 'SIMULACAO_INVALIDA',
        mensagem: 'simulacao_id inválido, expirado ou já consumido.',
      });
    }

    const activa = await this.prisma.temporada.findFirst({
      where: { activa: true },
    });
    if (!activa) {
      throw new ConflictException({
        codigo: 'CONFLICT',
        mensagem: 'Não existe temporada activa.',
      });
    }

    const politicaPlanteis = await this.prisma.politicaRolloverDominio.findUnique({
      where: { dominio: 'opc.planteis' },
    });

    const result = await this.prisma.$transaction(async (tx) => {
      await tx.temporada.update({
        where: { id: activa.id },
        data: {
          activa: false,
          estado: 'encerrada',
          dataFim: activa.dataFim ?? new Date(),
        },
      });

      const nova = await tx.temporada.create({
        data: {
          nome: dto.nome,
          dataInicio: new Date(dto.data_inicio),
          dataFim: dto.data_fim ? new Date(dto.data_fim) : null,
          activa: true,
          estado: 'activa',
        },
      });

      if (politicaPlanteis?.politicaDefault === PoliticaRollover.COPIAR) {
        const planteis = await tx.plantel.findMany({
          where: { temporadaId: activa.id },
          include: { atletas: true },
        });
        for (const pl of planteis) {
          const novo = await tx.plantel.create({
            data: {
              escalaoId: pl.escalaoId,
              temporadaId: nova.id,
              designacao: pl.designacao,
            },
          });
          if (pl.atletas.length > 0) {
            await tx.plantelAtleta.createMany({
              data: pl.atletas.map((pa) => ({
                plantelId: novo.id,
                atletaId: pa.atletaId,
                dataEntrada: pa.dataEntrada,
                estadoElegibilidade: pa.estadoElegibilidade,
              })),
            });
          }
        }
      }

      await tx.aberturaTemporadaSimulacao.update({
        where: { id: sim.id },
        data: { consumida: true },
      });

      return { nova, anterior: activa };
    });

    await this.audit.emit({
      actorId,
      tipoEvento: 'temporada.aberta',
      entidadeAlvo: 'temporada',
      idAlvo: result.nova.id,
      temporadaId: result.nova.id,
      payload: {
        temporada_anterior_id: result.anterior.id,
        temporada_nova_id: result.nova.id,
        nome: result.nova.nome,
      },
    });

    return {
      temporada_id: result.nova.id,
      temporada_nova_id: result.nova.id,
      temporada_anterior_id: result.anterior.id,
      nome: result.nova.nome,
      estado: result.nova.estado,
    };
  }

  async obterActiva() {
    const t = await this.prisma.temporada.findFirst({ where: { activa: true } });
    if (!t) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Sem temporada activa.',
      });
    }
    return {
      id: t.id,
      nome: t.nome,
      data_inicio: t.dataInicio.toISOString().slice(0, 10),
      activa: t.activa,
      estado: t.estado,
    };
  }
}
