import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { FeatureFlagService } from './feature-flag.service';
import { ConfigInstanciaPatchDto } from './dto/config-instancia-patch.dto';
import { ConfigBarPatchDto } from './dto/config-bar-patch.dto';

export const CONFIG_INSTANCIA_ID = 'c0000000-0000-4000-8000-000000000001';
export const CONFIG_BAR_ID = 'c0000000-0000-4000-8000-000000000002';

@Injectable()
export class ConfiguracaoService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly flags: FeatureFlagService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.flags.warmCache();
  }

  async getInstancia() {
    const row = await this.prisma.configuracaoInstancia.findFirst();
    if (!row) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Configuração da instância não inicializada.',
      });
    }
    return this.mapInstancia(row);
  }

  async patchInstancia(dto: ConfigInstanciaPatchDto) {
    const row = await this.prisma.configuracaoInstancia.update({
      where: { id: CONFIG_INSTANCIA_ID },
      data: {
        ...(dto.nome_clube !== undefined ? { nomeClube: dto.nome_clube } : {}),
        ...(dto.logo_url !== undefined ? { logoUrl: dto.logo_url } : {}),
        ...(dto.iban !== undefined ? { iban: dto.iban } : {}),
        ...(dto.morada !== undefined ? { morada: dto.morada } : {}),
        ...(dto.parametros_rigor !== undefined
          ? { parametrosRigor: dto.parametros_rigor as Prisma.InputJsonValue }
          : {}),
        ...(dto.parametros_auditoria !== undefined
          ? {
              parametrosAuditoria:
                dto.parametros_auditoria as Prisma.InputJsonValue,
            }
          : {}),
        ...(dto.parametros_backup !== undefined
          ? { parametrosBackup: dto.parametros_backup as Prisma.InputJsonValue }
          : {}),
      },
    });
    return this.mapInstancia(row);
  }

  async getBar() {
    const row = await this.prisma.configuracaoBar.findFirst();
    if (!row) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Configuração do bar não inicializada.',
      });
    }
    return {
      id: row.id,
      nome_estabelecimento: row.nomeEstabelecimento,
      parametros: row.parametros,
    };
  }

  async patchBar(dto: ConfigBarPatchDto) {
    const row = await this.prisma.configuracaoBar.update({
      where: { id: CONFIG_BAR_ID },
      data: {
        ...(dto.nome_estabelecimento !== undefined
          ? { nomeEstabelecimento: dto.nome_estabelecimento }
          : {}),
        ...(dto.parametros !== undefined
          ? { parametros: dto.parametros as Prisma.InputJsonValue }
          : {}),
      },
    });
    return {
      id: row.id,
      nome_estabelecimento: row.nomeEstabelecimento,
      parametros: row.parametros,
    };
  }

  async getCatalogosTatica() {
    const [pecas, setas, situacoes, categorias] = await Promise.all([
      this.prisma.tipoPecaTatica.findMany({ orderBy: { slug: 'asc' } }),
      this.prisma.tipoSetaTatica.findMany({ orderBy: { slug: 'asc' } }),
      this.prisma.tipoSituacaoTatica.findMany({ orderBy: { slug: 'asc' } }),
      this.prisma.categoriaExercicio.findMany({ orderBy: { slug: 'asc' } }),
    ]);
    return {
      tipos_peca: pecas.map((p) => ({
        id: p.id,
        slug: p.slug,
        nome: p.nome,
        descricao: p.descricao,
        icone_svg_id: p.iconeSvgId,
        cor_padrao: p.corPadrao,
      })),
      tipos_seta: setas.map((s) => ({
        id: s.id,
        slug: s.slug,
        nome: s.nome,
        descricao: s.descricao,
        traco_padrao: s.tracoPadrao,
      })),
      tipos_situacao: situacoes.map((s) => ({
        id: s.id,
        slug: s.slug,
        nome: s.nome,
      })),
      categorias_exercicio: categorias.map((c) => ({
        id: c.id,
        slug: c.slug,
        nome: c.nome,
      })),
    };
  }

  async demoFlagGated() {
    return { mensagem: 'Camada opcional activa.' };
  }

  private mapInstancia(row: {
    id: string;
    nomeClube: string;
    logoUrl: string | null;
    iban: string | null;
    morada: string | null;
    parametrosRigor: unknown;
    parametrosAuditoria: unknown;
    parametrosBackup: unknown;
  }) {
    return {
      id: row.id,
      nome_clube: row.nomeClube,
      logo_url: row.logoUrl,
      iban: row.iban,
      morada: row.morada,
      parametros_rigor: row.parametrosRigor,
      parametros_auditoria: row.parametrosAuditoria,
      parametros_backup: row.parametrosBackup,
    };
  }
}
