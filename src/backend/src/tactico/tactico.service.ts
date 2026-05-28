import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, VisibilidadeAnalise } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { EsquemaCreateDto } from './dto/esquema-create.dto';
import { EsquemaPatchDto } from './dto/esquema-patch.dto';
import { ExercicioCreateDto } from './dto/exercicio-create.dto';
import { ExercicioPatchDto } from './dto/exercicio-patch.dto';
import { ExercicioEventoAnexarDto } from './dto/exercicio-evento-anexar.dto';
import {
  emptyPayloadTatico,
  validarPayloadTatico,
} from './payload-tatico';

@Injectable()
export class TacticoService {
  constructor(private readonly prisma: PrismaService) {}

  async listEsquemas() {
    const rows = await this.prisma.esquemaTatico.findMany({
      include: { tipoSituacao: true },
      orderBy: { updatedAt: 'desc' },
    });
    return rows.map((r) => this.mapEsquema(r));
  }

  async getEsquema(id: string) {
    const row = await this.prisma.esquemaTatico.findUnique({
      where: { id },
      include: { tipoSituacao: true },
    });
    if (!row) {
      throw notFound('Esquema tático');
    }
    return this.mapEsquema(row);
  }

  async createEsquema(actorUtilizadorId: string, dto: EsquemaCreateDto) {
    const pessoaId = await this.pessoaIdFromUtilizador(actorUtilizadorId);
    const payload = validarPayloadTatico(dto.payload ?? emptyPayloadTatico());
    const row = await this.prisma.esquemaTatico.create({
      data: {
        autorPessoaId: pessoaId,
        titulo: dto.titulo,
        tipoSituacaoId: dto.tipo_situacao_id,
        adversarioLabel: dto.adversario_label,
        visibilidade: dto.visibilidade ?? VisibilidadeAnalise.privado,
        eventoCampoId: dto.evento_campo_id,
        payload: payload as unknown as Prisma.InputJsonValue,
      },
      include: { tipoSituacao: true },
    });
    return this.mapEsquema(row);
  }

  async patchEsquema(id: string, dto: EsquemaPatchDto) {
    const existing = await this.prisma.esquemaTatico.findUnique({ where: { id } });
    if (!existing) {
      throw notFound('Esquema tático');
    }
    const payload = dto.payload !== undefined
      ? validarPayloadTatico(dto.payload)
      : undefined;
    const row = await this.prisma.esquemaTatico.update({
      where: { id },
      data: {
        ...(dto.titulo !== undefined ? { titulo: dto.titulo } : {}),
        ...(dto.tipo_situacao_id !== undefined
          ? { tipoSituacaoId: dto.tipo_situacao_id }
          : {}),
        ...(dto.adversario_label !== undefined
          ? { adversarioLabel: dto.adversario_label }
          : {}),
        ...(dto.visibilidade !== undefined
          ? { visibilidade: dto.visibilidade }
          : {}),
        ...(dto.evento_campo_id !== undefined
          ? { eventoCampoId: dto.evento_campo_id }
          : {}),
        ...(payload !== undefined
          ? { payload: payload as unknown as Prisma.InputJsonValue }
          : {}),
      },
      include: { tipoSituacao: true },
    });
    return this.mapEsquema(row);
  }

  async deleteEsquema(id: string) {
    await this.getEsquema(id);
    await this.prisma.esquemaTatico.delete({ where: { id } });
    return { id, eliminado: true };
  }

  async listExercicios() {
    const rows = await this.prisma.exercicio.findMany({
      include: { categoria: true },
      orderBy: { updatedAt: 'desc' },
    });
    return rows.map((r) => this.mapExercicio(r));
  }

  async getExercicio(id: string) {
    const row = await this.prisma.exercicio.findUnique({
      where: { id },
      include: { categoria: true },
    });
    if (!row) {
      throw notFound('Exercício');
    }
    return this.mapExercicio(row);
  }

  async createExercicio(actorUtilizadorId: string, dto: ExercicioCreateDto) {
    const pessoaId = await this.pessoaIdFromUtilizador(actorUtilizadorId);
    const payload = validarPayloadTatico(dto.payload ?? emptyPayloadTatico());
    const row = await this.prisma.exercicio.create({
      data: {
        autorPessoaId: pessoaId,
        titulo: dto.titulo,
        descricao: dto.descricao,
        duracaoMin: dto.duracao_min,
        categoriaId: dto.categoria_id,
        foco: dto.foco,
        visibilidade: dto.visibilidade ?? VisibilidadeAnalise.privado,
        payload: payload as unknown as Prisma.InputJsonValue,
      },
      include: { categoria: true },
    });
    return this.mapExercicio(row);
  }

  async patchExercicio(id: string, dto: ExercicioPatchDto) {
    const existing = await this.prisma.exercicio.findUnique({ where: { id } });
    if (!existing) {
      throw notFound('Exercício');
    }
    const payload = dto.payload !== undefined
      ? validarPayloadTatico(dto.payload)
      : undefined;
    const row = await this.prisma.exercicio.update({
      where: { id },
      data: {
        ...(dto.titulo !== undefined ? { titulo: dto.titulo } : {}),
        ...(dto.descricao !== undefined ? { descricao: dto.descricao } : {}),
        ...(dto.duracao_min !== undefined ? { duracaoMin: dto.duracao_min } : {}),
        ...(dto.categoria_id !== undefined ? { categoriaId: dto.categoria_id } : {}),
        ...(dto.foco !== undefined ? { foco: dto.foco } : {}),
        ...(dto.visibilidade !== undefined
          ? { visibilidade: dto.visibilidade }
          : {}),
        ...(payload !== undefined
          ? { payload: payload as unknown as Prisma.InputJsonValue }
          : {}),
      },
      include: { categoria: true },
    });
    return this.mapExercicio(row);
  }

  async deleteExercicio(id: string) {
    await this.getExercicio(id);
    await this.prisma.exercicio.delete({ where: { id } });
    return { id, eliminado: true };
  }

  async listExerciciosEvento(eventoCampoId: string) {
    await this.assertEvento(eventoCampoId);
    const rows = await this.prisma.exercicioEvento.findMany({
      where: { eventoCampoId },
      include: {
        exercicio: { include: { categoria: true } },
      },
      orderBy: { posicaoSessao: 'asc' },
    });
    return rows.map((r) => ({
      exercicio_id: r.exercicioId,
      evento_campo_id: r.eventoCampoId,
      posicao_sessao: r.posicaoSessao,
      notas: r.notas,
      exercicio: this.mapExercicio(r.exercicio),
    }));
  }

  async anexarExerciciosEvento(
    eventoCampoId: string,
    dto: ExercicioEventoAnexarDto,
  ) {
    await this.assertEvento(eventoCampoId);
    const created = [];
    for (const item of dto.exercicios) {
      await this.getExercicio(item.exercicio_id);
      const row = await this.prisma.exercicioEvento.upsert({
        where: {
          exercicioId_eventoCampoId: {
            exercicioId: item.exercicio_id,
            eventoCampoId,
          },
        },
        create: {
          exercicioId: item.exercicio_id,
          eventoCampoId,
          posicaoSessao: item.posicao_sessao,
          notas: item.notas,
        },
        update: {
          posicaoSessao: item.posicao_sessao,
          notas: item.notas,
        },
      });
      created.push(row);
    }
    return this.listExerciciosEvento(eventoCampoId);
  }

  async desanexarExercicioEvento(eventoCampoId: string, exercicioId: string) {
    await this.assertEvento(eventoCampoId);
    await this.prisma.exercicioEvento.deleteMany({
      where: { eventoCampoId, exercicioId },
    });
    return { evento_campo_id: eventoCampoId, exercicio_id: exercicioId, eliminado: true };
  }

  private async pessoaIdFromUtilizador(utilizadorId: string): Promise<string> {
    const u = await this.prisma.utilizador.findUnique({
      where: { id: utilizadorId },
    });
    if (!u?.pessoaId) {
      throw new BadRequestException({
        codigo: 'BAD_REQUEST',
        mensagem: 'Utilizador sem pessoa associada.',
      });
    }
    return u.pessoaId;
  }

  private async assertEvento(eventoCampoId: string) {
    const ev = await this.prisma.eventoCampo.findUnique({
      where: { id: eventoCampoId },
    });
    if (!ev) {
      throw notFound('Evento de campo');
    }
  }

  private mapEsquema(row: {
    id: string;
    titulo: string;
    adversarioLabel: string | null;
    visibilidade: VisibilidadeAnalise;
    eventoCampoId: string | null;
    payload: unknown;
    createdAt: Date;
    updatedAt: Date;
    tipoSituacao: { id: string; slug: string; nome: string };
  }) {
    return {
      id: row.id,
      titulo: row.titulo,
      tipo_situacao: row.tipoSituacao,
      adversario_label: row.adversarioLabel,
      visibilidade: row.visibilidade,
      evento_campo_id: row.eventoCampoId,
      payload: row.payload,
      created_at: row.createdAt.toISOString(),
      updated_at: row.updatedAt.toISOString(),
    };
  }

  private mapExercicio(row: {
    id: string;
    titulo: string;
    descricao: string | null;
    duracaoMin: number | null;
    foco: string | null;
    visibilidade: VisibilidadeAnalise;
    payload: unknown;
    createdAt: Date;
    updatedAt: Date;
    categoria: { id: string; slug: string; nome: string };
  }) {
    return {
      id: row.id,
      titulo: row.titulo,
      descricao: row.descricao,
      duracao_min: row.duracaoMin,
      categoria: row.categoria,
      foco: row.foco,
      visibilidade: row.visibilidade,
      payload: row.payload,
      created_at: row.createdAt.toISOString(),
      updated_at: row.updatedAt.toISOString(),
    };
  }
}

function notFound(entidade: string): never {
  throw new NotFoundException({
    codigo: 'NOT_FOUND',
    mensagem: `${entidade} não encontrado.`,
  });
}
