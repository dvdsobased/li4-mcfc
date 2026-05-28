import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../auditoria/audit.service';

@Injectable()
export class FeatureFlagService {
  private cache = new Map<string, boolean>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async warmCache(): Promise<void> {
    const rows = await this.prisma.funcionalidadeOpcional.findMany();
    this.cache.clear();
    for (const row of rows) {
      this.cache.set(row.slug, row.activa);
    }
  }

  async isEnabled(slug: string): Promise<boolean> {
    if (this.cache.has(slug)) {
      return this.cache.get(slug) === true;
    }
    const row = await this.prisma.funcionalidadeOpcional.findUnique({
      where: { slug },
    });
    const activa = row?.activa ?? false;
    this.cache.set(slug, activa);
    return activa;
  }

  async listAll(moduloAfectado?: string) {
    const rows = await this.prisma.funcionalidadeOpcional.findMany({
      where: moduloAfectado ? { moduloAfectado } : undefined,
      orderBy: [{ moduloAfectado: 'asc' }, { slug: 'asc' }],
    });
    return rows.map((r) => this.mapFlag(r));
  }

  async setActive(
    actorId: string,
    slug: string,
    activa: boolean,
    superficieUi: string,
    allowedModulos?: string[],
  ) {
    const row = await this.prisma.funcionalidadeOpcional.findUnique({
      where: { slug },
    });
    if (!row) {
      return null;
    }
    if (allowedModulos && !allowedModulos.includes(row.moduloAfectado)) {
      return null;
    }

    const antes = row.activa;
    const updated = await this.prisma.$transaction(async (tx) => {
      const next = await tx.funcionalidadeOpcional.update({
        where: { slug },
        data: { activa },
      });
      await this.audit.emit({
        actorId,
        tipoEvento: 'config.flag.alterar',
        entidadeAlvo: 'funcionalidade_opcional',
        idAlvo: next.id,
        payload: {
          slug,
          activa_antes: antes,
          activa_depois: activa,
          superficie_ui: superficieUi,
        },
      });
      return next;
    });

    this.cache.set(slug, activa);
    return this.mapFlag(updated);
  }

  invalidate(): void {
    this.cache.clear();
  }

  private mapFlag(row: {
    id: string;
    slug: string;
    nome: string;
    descricao: string;
    impactoOperacional: string;
    moduloAfectado: string;
    activa: boolean;
    prioridadeMvp: string;
    defaultActiva: boolean;
  }) {
    return {
      id: row.id,
      slug: row.slug,
      nome: row.nome,
      descricao: row.descricao,
      impacto_operacional: row.impactoOperacional,
      modulo_afectado: row.moduloAfectado,
      activa: row.activa,
      prioridade_mvp: row.prioridadeMvp,
      default_activa: row.defaultActiva,
    };
  }
}
