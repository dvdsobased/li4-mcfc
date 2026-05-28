import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ConfirmacaoConvocatoria,
  EstadoConvocatoria,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { McfcContexto } from '../common/types/api-envelope';
import { BoleiaCreateDto } from './dto/boleia-create.dto';
import { ConfirmacoesPatchDto } from './dto/confirmacoes-patch.dto';
import { ConvocatoriaUpsertDto } from './dto/convocatoria-upsert.dto';
import { PresencasPutDto } from './dto/presencas-put.dto';
import { TransicoesPostDto } from './dto/transicoes-post.dto';
import { GateFederativoService } from '../federativo/gate-federativo.service';

export type EventoCampoResumo = {
  id: string;
  titulo: string | null;
  discriminador: string;
  tipo_slug: string;
  tipo_nome: string;
  data_hora: string;
  local: string | null;
  adversario: string | null;
  escalao_id: string;
  escalao_nome: string;
  total_plantel: number;
};

export type PresencaLinha = {
  atleta_id: string;
  nome: string;
  numero_camisola: number | null;
  posicao: string | null;
  presente: boolean | null;
};

export type ItemConvocatoriaLinha = {
  atleta_id: string;
  nome: string;
  numero_camisola: number | null;
  posicao: string | null;
  convocado: boolean;
  confirmacao: ConfirmacaoConvocatoria;
  nota: string | null;
};

export type ConvocatoriaResposta = {
  id: string;
  evento_id: string;
  estado: EstadoConvocatoria;
  publicada_em: string | null;
  mensagem: string | null;
  itens: ItemConvocatoriaLinha[];
  resumo: {
    convocados: number;
    confirmados: number;
    pendentes: number;
    indisponiveis: number;
  };
};

@Injectable()
export class CampoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateFederativo: GateFederativoService,
  ) {}

  async listEventos(contexto: McfcContexto) {
    const { plantelId, escalaoId } = await this.resolvePlantelScope(contexto);

    const rows = await this.prisma.eventoCampo.findMany({
      where: {
        plantelId,
        temporadaId: contexto.temporada_id,
      },
      include: {
        plantel: {
          include: {
            escalao: true,
            _count: { select: { atletas: true } },
          },
        },
        tipoEventoCampo: true,
      },
      orderBy: { dataHora: 'asc' },
    });

    return rows.map((e) => this.toEventoResumo(e, escalaoId));
  }

  async getEventoById(id: string, contexto: McfcContexto) {
    const evento = await this.findEventoInScopeOrThrow(id, contexto);
    return this.toEventoResumo(evento, evento.plantel.escalaoId);
  }

  async listPresencas(eventoId: string, contexto: McfcContexto) {
    const evento = await this.findEventoInScopeOrThrow(eventoId, contexto);

    const plantelAtletas = await this.prisma.plantelAtleta.findMany({
      where: { plantelId: evento.plantelId },
      include: {
        atleta: { include: { pessoa: true } },
      },
      orderBy: { atleta: { numeroCamisola: 'asc' } },
    });

    const presencas = await this.prisma.presenca.findMany({
      where: { eventoCampoId: evento.id },
    });
    const porAtleta = new Map(presencas.map((p) => [p.atletaId, p.presente]));

    const linhas: PresencaLinha[] = plantelAtletas.map((pa) => ({
      atleta_id: pa.atletaId,
      nome: pa.atleta.pessoa.nome,
      numero_camisola: pa.atleta.numeroCamisola,
      posicao: pa.atleta.posicao,
      presente: porAtleta.has(pa.atletaId) ? porAtleta.get(pa.atletaId)! : null,
    }));

    return {
      evento: this.toEventoResumo(evento, evento.plantel.escalaoId),
      presencas: linhas,
    };
  }

  async putPresencas(
    eventoId: string,
    utilizadorId: string,
    body: PresencasPutDto,
    contexto: McfcContexto,
  ) {
    const evento = await this.findEventoInScopeOrThrow(eventoId, contexto);

    const atletaIdsPlantel = new Set(
      (
        await this.prisma.plantelAtleta.findMany({
          where: { plantelId: evento.plantelId },
          select: { atletaId: true },
        })
      ).map((r) => r.atletaId),
    );

    for (const item of body.presencas) {
      if (!atletaIdsPlantel.has(item.atleta_id)) {
        throw new ForbiddenException({
          codigo: 'FORBIDDEN',
          mensagem: 'Atleta fora do plantel do evento.',
        });
      }
    }

    await this.prisma.$transaction(
      body.presencas.map((item) =>
        this.prisma.presenca.upsert({
          where: {
            eventoCampoId_atletaId: {
              eventoCampoId: evento.id,
              atletaId: item.atleta_id,
            },
          },
          create: {
            eventoCampoId: evento.id,
            atletaId: item.atleta_id,
            temporadaId: evento.temporadaId,
            presente: item.presente,
            registadoPorId: utilizadorId,
            responsavelId: utilizadorId,
          },
          update: {
            presente: item.presente,
            registadoPorId: utilizadorId,
            responsavelId: utilizadorId,
          },
        }),
      ),
    );

    return this.listPresencas(eventoId, contexto);
  }

  async getConvocatoria(eventoId: string, contexto: McfcContexto) {
    const evento = await this.findEventoInScopeOrThrow(eventoId, contexto);
    const conv = await this.ensureConvocatoriaWithPlantel(evento);
    return this.toConvocatoriaResposta(conv, evento);
  }

  async putConvocatoria(
    eventoId: string,
    body: ConvocatoriaUpsertDto,
    contexto: McfcContexto,
  ) {
    const evento = await this.findEventoInScopeOrThrow(eventoId, contexto);
    if (evento.discriminador !== 'jogo') {
      throw new BadRequestException({
        codigo: 'BAD_REQUEST',
        mensagem: 'Convocatória só se aplica a jogos.',
      });
    }

    const atletaIdsPlantel = new Set(
      (
        await this.prisma.plantelAtleta.findMany({
          where: { plantelId: evento.plantelId },
          select: { atletaId: true },
        })
      ).map((r) => r.atletaId),
    );

    for (const atletaId of body.atleta_ids) {
      if (!atletaIdsPlantel.has(atletaId)) {
        throw new ForbiddenException({
          codigo: 'FORBIDDEN',
          mensagem: 'Atleta fora do plantel do evento.',
        });
      }
    }

    const convocados = body.atleta_ids.filter((id) => atletaIdsPlantel.has(id));
    if (convocados.length > 0) {
      await this.gateFederativo.assertConvocatoriaAllowed(convocados, evento.id);
    }

    const publicadaEm =
      body.estado === EstadoConvocatoria.publicada ? new Date() : null;

    await this.prisma.$transaction(async (tx) => {
      const conv = await tx.convocatoria.upsert({
        where: { eventoCampoId: evento.id },
        create: {
          eventoCampoId: evento.id,
          estado: body.estado,
          mensagem: body.mensagem ?? null,
          publicadaEm,
        },
        update: {
          estado: body.estado,
          mensagem: body.mensagem ?? null,
          ...(publicadaEm ? { publicadaEm } : {}),
        },
      });

      const convocadosSet = new Set(body.atleta_ids);
      for (const atletaId of atletaIdsPlantel) {
        await tx.itemConvocatoria.upsert({
          where: {
            convocatoriaId_atletaId: {
              convocatoriaId: conv.id,
              atletaId,
            },
          },
          create: {
            convocatoriaId: conv.id,
            atletaId,
            convocado: convocadosSet.has(atletaId),
          },
          update: { convocado: convocadosSet.has(atletaId) },
        });
      }
    });

    return this.getConvocatoria(eventoId, contexto);
  }

  async patchConfirmacoes(
    eventoId: string,
    utilizadorId: string,
    body: ConfirmacoesPatchDto,
    contexto: McfcContexto,
    atletaIdsScope?: string[],
  ) {
    const evento = await this.findEventoInScopeOrThrow(eventoId, contexto);
    const conv = await this.prisma.convocatoria.findUnique({
      where: { eventoCampoId: evento.id },
      include: { itens: true },
    });

    if (!conv || conv.estado !== EstadoConvocatoria.publicada) {
      throw new BadRequestException({
        codigo: 'BAD_REQUEST',
        mensagem: 'Convocatória não publicada.',
      });
    }

    const item = conv.itens.find(
      (i) => i.atletaId === body.atleta_id && i.convocado,
    );
    if (!item) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Atleta não convocado neste evento.',
      });
    }

    if (atletaIdsScope && !atletaIdsScope.includes(body.atleta_id)) {
      throw new ForbiddenException({
        codigo: 'FORBIDDEN',
        mensagem: 'Sem permissão para confirmar este atleta.',
      });
    }

    if (body.confirmacao === ConfirmacaoConvocatoria.pendente) {
      throw new BadRequestException({
        codigo: 'BAD_REQUEST',
        mensagem: 'Confirmação deve ser disponivel ou indisponivel.',
      });
    }

    const agora = new Date();
    await this.prisma.$transaction([
      this.prisma.itemConvocatoria.update({
        where: {
          convocatoriaId_atletaId: {
            convocatoriaId: conv.id,
            atletaId: body.atleta_id,
          },
        },
        data: {
          confirmacao: body.confirmacao,
          nota: body.nota ?? null,
          confirmadoPorId: utilizadorId,
          confirmadoEm: agora,
        },
      }),
      this.prisma.confirmacaoEE.upsert({
        where: {
          convocatoriaId_atletaId_utilizadorId: {
            convocatoriaId: conv.id,
            atletaId: body.atleta_id,
            utilizadorId,
          },
        },
        create: {
          convocatoriaId: conv.id,
          atletaId: body.atleta_id,
          utilizadorId,
          confirmacao: body.confirmacao,
          nota: body.nota ?? null,
        },
        update: {
          confirmacao: body.confirmacao,
          nota: body.nota ?? null,
        },
      }),
    ]);

    return this.getConvocatoria(eventoId, contexto);
  }

  async getRelatorioEscalao(escalaoId: string, contexto: McfcContexto) {
    if (!contexto.temporada_id) {
      throw new ForbiddenException({
        codigo: 'FORBIDDEN',
        mensagem: 'Contexto operacional em falta (temporada_id).',
      });
    }

    const plantel = await this.prisma.plantel.findUnique({
      where: {
        escalaoId_temporadaId: {
          escalaoId,
          temporadaId: contexto.temporada_id,
        },
      },
      include: {
        escalao: true,
        atletas: { include: { atleta: { include: { pessoa: true } } } },
      },
    });

    if (!plantel) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Plantel não encontrado.',
      });
    }

    const atletaIds = plantel.atletas.map((pa) => pa.atletaId);
    const presencas = await this.prisma.presenca.findMany({
      where: {
        temporadaId: contexto.temporada_id,
        atletaId: { in: atletaIds },
        eventoCampo: { plantelId: plantel.id },
      },
    });

    const presencasPorAtleta = new Map<string, { total: number; presentes: number }>();
    for (const id of atletaIds) {
      presencasPorAtleta.set(id, { total: 0, presentes: 0 });
    }
    for (const p of presencas) {
      const agg = presencasPorAtleta.get(p.atletaId)!;
      agg.total += 1;
      if (p.presente) agg.presentes += 1;
    }

    const convocatoriasPendentes = await this.prisma.itemConvocatoria.count({
      where: {
        convocado: true,
        confirmacao: ConfirmacaoConvocatoria.pendente,
        convocatoria: {
          estado: EstadoConvocatoria.publicada,
          eventoCampo: { plantelId: plantel.id },
        },
      },
    });

    return {
      escalao_id: escalaoId,
      escalao_nome: plantel.escalao.nomeSubN,
      temporada_id: contexto.temporada_id,
      totais: {
        atletas: plantel.atletas.length,
        convocatorias_pendentes: convocatoriasPendentes,
      },
      atletas: plantel.atletas.map((pa) => {
        const stats = presencasPorAtleta.get(pa.atletaId) ?? {
          total: 0,
          presentes: 0,
        };
        return {
          atleta_id: pa.atletaId,
          nome: pa.atleta.pessoa.nome,
          numero_camisola: pa.atleta.numeroCamisola,
          estado_elegibilidade: pa.estadoElegibilidade,
          presencas_registadas: stats.total,
          presencas_presentes: stats.presentes,
          taxa_presenca_pct:
            stats.total > 0
              ? Math.round((stats.presentes / stats.total) * 100)
              : null,
        };
      }),
    };
  }

  async postTransicoes(body: TransicoesPostDto, contexto: McfcContexto) {
    if (!contexto.temporada_id) {
      throw new ForbiddenException({
        codigo: 'FORBIDDEN',
        mensagem: 'Contexto operacional em falta (temporada_id).',
      });
    }

    const plantelDestino = await this.prisma.plantel.findUnique({
      where: {
        escalaoId_temporadaId: {
          escalaoId: body.escalao_destino_id,
          temporadaId: contexto.temporada_id,
        },
      },
      include: { escalao: true },
    });

    if (!plantelDestino) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Plantel de destino não encontrado.',
      });
    }

    const movimentos: Array<{
      atleta_id: string;
      plantel_origem_id: string;
      plantel_destino_id: string;
    }> = [];

    for (const atletaId of body.atleta_ids) {
      const origem = await this.prisma.plantelAtleta.findFirst({
        where: {
          atletaId,
          plantel: { temporadaId: contexto.temporada_id },
        },
      });
      if (!origem) {
        throw new NotFoundException({
          codigo: 'NOT_FOUND',
          mensagem: `Atleta ${atletaId} sem plantel na temporada.`,
        });
      }
      if (origem.plantelId !== plantelDestino.id) {
        movimentos.push({
          atleta_id: atletaId,
          plantel_origem_id: origem.plantelId,
          plantel_destino_id: plantelDestino.id,
        });
      }
    }

    if (body.dry_run) {
      return {
        dry_run: true,
        escalao_destino_id: body.escalao_destino_id,
        escalao_destino_nome: plantelDestino.escalao.nomeSubN,
        movimentos,
      };
    }

    await this.prisma.$transaction(
      movimentos.map((m) =>
        this.prisma.plantelAtleta.update({
          where: {
            plantelId_atletaId: {
              plantelId: m.plantel_origem_id,
              atletaId: m.atleta_id,
            },
          },
          data: { plantelId: m.plantel_destino_id },
        }),
      ),
    );

    return {
      dry_run: false,
      escalao_destino_id: body.escalao_destino_id,
      escalao_destino_nome: plantelDestino.escalao.nomeSubN,
      movimentos,
    };
  }

  async listBoleias(eventoId: string | undefined, contexto: McfcContexto) {
    const { plantelId } = await this.resolvePlantelScope(contexto);
    const rows = await this.prisma.boleia.findMany({
      where: {
        ...(eventoId ? { eventoCampoId: eventoId } : {}),
        eventoCampo: { plantelId },
      },
      include: {
        ofertante: { include: { pessoa: true } },
        atletaBeneficiario: { include: { pessoa: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return rows.map((b) => ({
      id: b.id,
      evento_id: b.eventoCampoId,
      ofertante: {
        id: b.ofertanteUtilizadorId,
        nome: b.ofertante.pessoa?.nome ?? b.ofertante.email,
      },
      atleta_beneficiario: b.atletaBeneficiario
        ? { id: b.atletaBeneficiarioId, nome: b.atletaBeneficiario.pessoa.nome }
        : null,
      lugares: b.lugares,
      local_encontro: b.localEncontro,
      nota: b.nota,
      estado: b.estado,
      disclaimer_aceite_em: b.disclaimerAceiteEm?.toISOString() ?? null,
      created_at: b.createdAt.toISOString(),
    }));
  }

  async createBoleia(
    utilizadorId: string,
    body: BoleiaCreateDto,
    contexto: McfcContexto,
  ) {
    if (!body.aceitar_disclaimer) {
      throw new BadRequestException({
        codigo: 'BAD_REQUEST',
        mensagem: 'É obrigatório aceitar o disclaimer legal (NFR-LEG-01).',
      });
    }

    const evento = await this.findEventoInScopeOrThrow(body.evento_id, contexto);
    const conv = await this.prisma.convocatoria.findUnique({
      where: { eventoCampoId: evento.id },
    });
    if (!conv || conv.estado !== EstadoConvocatoria.publicada) {
      throw new BadRequestException({
        codigo: 'BAD_REQUEST',
        mensagem: 'Boleias exigem convocatória publicada.',
      });
    }

    if (body.atleta_beneficiario_id) {
      const noPlantel = await this.prisma.plantelAtleta.findUnique({
        where: {
          plantelId_atletaId: {
            plantelId: evento.plantelId,
            atletaId: body.atleta_beneficiario_id,
          },
        },
      });
      if (!noPlantel) {
        throw new ForbiddenException({
          codigo: 'FORBIDDEN',
          mensagem: 'Atleta fora do plantel.',
        });
      }
    }

    const row = await this.prisma.boleia.create({
      data: {
        eventoCampoId: evento.id,
        ofertanteUtilizadorId: utilizadorId,
        atletaBeneficiarioId: body.atleta_beneficiario_id ?? null,
        lugares: body.lugares,
        localEncontro: body.local_encontro ?? null,
        nota: body.nota ?? null,
        disclaimerAceiteEm: new Date(),
      },
      include: {
        ofertante: { include: { pessoa: true } },
        atletaBeneficiario: { include: { pessoa: true } },
      },
    });

    return {
      id: row.id,
      evento_id: row.eventoCampoId,
      ofertante: {
        id: row.ofertanteUtilizadorId,
        nome: row.ofertante.pessoa?.nome ?? row.ofertante.email,
      },
      atleta_beneficiario: row.atletaBeneficiario
        ? { id: row.atletaBeneficiarioId, nome: row.atletaBeneficiario.pessoa.nome }
        : null,
      lugares: row.lugares,
      local_encontro: row.localEncontro,
      nota: row.nota,
      estado: row.estado,
      disclaimer_aceite_em: row.disclaimerAceiteEm?.toISOString() ?? null,
      created_at: row.createdAt.toISOString(),
    };
  }

  private async ensureConvocatoriaWithPlantel(
    evento: Prisma.EventoCampoGetPayload<{
      include: {
        plantel: {
          include: {
            escalao: true;
            _count: { select: { atletas: true } };
            atletas: { include: { atleta: { include: { pessoa: true } } } };
          };
        };
        tipoEventoCampo: true;
      };
    }>,
  ) {
    let conv = await this.prisma.convocatoria.findUnique({
      where: { eventoCampoId: evento.id },
      include: {
        itens: { include: { atleta: { include: { pessoa: true } } } },
      },
    });

    if (!conv) {
      conv = await this.prisma.convocatoria.create({
        data: { eventoCampoId: evento.id },
        include: {
          itens: { include: { atleta: { include: { pessoa: true } } } },
        },
      });
    }

    const itensMap = new Map(conv.itens.map((i) => [i.atletaId, i]));
    for (const pa of evento.plantel.atletas ?? []) {
      if (!itensMap.has(pa.atletaId)) {
        const created = await this.prisma.itemConvocatoria.create({
          data: {
            convocatoriaId: conv.id,
            atletaId: pa.atletaId,
            convocado: false,
          },
          include: { atleta: { include: { pessoa: true } } },
        });
        conv.itens.push(created);
      }
    }

    return conv;
  }

  private toConvocatoriaResposta(
    conv: Prisma.ConvocatoriaGetPayload<{
      include: {
        itens: { include: { atleta: { include: { pessoa: true } } } };
      };
    }>,
    evento: {
      id: string;
      plantel: {
        atletas?: Array<{
          atletaId: string;
          atleta: {
            pessoa: { nome: string };
            numeroCamisola: number | null;
            posicao: string | null;
          };
        }>;
      };
    },
  ): ConvocatoriaResposta {
    const plantelMap = new Map(
      (evento.plantel.atletas ?? []).map((pa) => [pa.atletaId, pa.atleta]),
    );

    const itens: ItemConvocatoriaLinha[] = conv.itens
      .filter((i) => plantelMap.has(i.atletaId))
      .map((i) => {
        const atleta = plantelMap.get(i.atletaId)!;
        return {
          atleta_id: i.atletaId,
          nome: atleta.pessoa.nome,
          numero_camisola: atleta.numeroCamisola,
          posicao: atleta.posicao,
          convocado: i.convocado,
          confirmacao: i.confirmacao,
          nota: i.nota,
        };
      })
      .sort((a, b) => (a.numero_camisola ?? 99) - (b.numero_camisola ?? 99));

    const convocados = itens.filter((i) => i.convocado);
    return {
      id: conv.id,
      evento_id: evento.id,
      estado: conv.estado,
      publicada_em: conv.publicadaEm?.toISOString() ?? null,
      mensagem: conv.mensagem,
      itens,
      resumo: {
        convocados: convocados.length,
        confirmados: convocados.filter(
          (i) => i.confirmacao === ConfirmacaoConvocatoria.disponivel,
        ).length,
        pendentes: convocados.filter(
          (i) => i.confirmacao === ConfirmacaoConvocatoria.pendente,
        ).length,
        indisponiveis: convocados.filter(
          (i) => i.confirmacao === ConfirmacaoConvocatoria.indisponivel,
        ).length,
      },
    };
  }

  private async resolvePlantelScope(contexto: McfcContexto) {
    if (!contexto.temporada_id) {
      throw new ForbiddenException({
        codigo: 'FORBIDDEN',
        mensagem: 'Contexto operacional em falta (temporada_id).',
      });
    }
    if (!contexto.escalao_id) {
      throw new ForbiddenException({
        codigo: 'FORBIDDEN',
        mensagem: 'Contexto operacional em falta (escalao_id).',
      });
    }

    const plantel = await this.prisma.plantel.findUnique({
      where: {
        escalaoId_temporadaId: {
          escalaoId: contexto.escalao_id,
          temporadaId: contexto.temporada_id,
        },
      },
    });

    if (!plantel) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Plantel não encontrado para o contexto activo.',
      });
    }

    return { plantelId: plantel.id, escalaoId: contexto.escalao_id };
  }

  private async findEventoInScopeOrThrow(id: string, contexto: McfcContexto) {
    const { plantelId } = await this.resolvePlantelScope(contexto);

    const evento = await this.prisma.eventoCampo.findFirst({
      where: {
        id,
        plantelId,
        temporadaId: contexto.temporada_id,
      },
      include: {
        plantel: {
          include: {
            escalao: true,
            _count: { select: { atletas: true } },
            atletas: {
              include: { atleta: { include: { pessoa: true } } },
            },
          },
        },
        tipoEventoCampo: true,
      },
    });

    if (!evento) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Evento não encontrado.',
      });
    }

    return evento;
  }

  private toEventoResumo(
    row: Prisma.EventoCampoGetPayload<{
      include: {
        plantel: {
          include: {
            escalao: true;
            _count: { select: { atletas: true } };
          };
        };
        tipoEventoCampo: true;
      };
    }>,
    escalaoId: string,
  ): EventoCampoResumo {
    return {
      id: row.id,
      titulo: row.titulo,
      discriminador: row.discriminador,
      tipo_slug: row.tipoEventoCampo.slug,
      tipo_nome: row.tipoEventoCampo.nome,
      data_hora: row.dataHora.toISOString(),
      local: row.local,
      adversario: row.adversario,
      escalao_id: escalaoId,
      escalao_nome: row.plantel.escalao.nomeSubN,
      total_plantel: row.plantel._count.atletas,
    };
  }
}
