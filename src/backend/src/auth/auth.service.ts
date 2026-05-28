import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { PolicyService } from '../policy/policy.service';
import { MailService } from './mail/mail.service';
import { McfcContexto } from '../common/types/api-envelope';
import { McfcContextoDto } from './dto/mcfc-contexto.dto';
import { filterNavByCapabilities } from './nav-mestre';

const MAGIC_LINK_TTL_MS = 15 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly mail: MailService,
    private readonly policy: PolicyService,
  ) {}

  async solicitarMagicLink(
    email: string,
  ): Promise<{ aceite: true; dev_token?: string }> {
    const utilizador = await this.prisma.utilizador.findUnique({
      where: { email },
    });
    if (!utilizador?.activo) {
      return { aceite: true };
    }

    const token = randomBytes(32).toString('hex');
    const tokenHash = await bcrypt.hash(token, 10);
    const expiresAt = new Date(Date.now() + MAGIC_LINK_TTL_MS);

    await this.prisma.desafioAutenticacao.create({
      data: {
        email,
        tokenHash,
        expiresAt,
      },
    });

    await this.mail.sendMagicLink(email, token);

    const expose =
      this.config.get<string>('MAGIC_LINK_DEV_EXPOSE') === 'true' ||
      this.config.get<string>('NODE_ENV') === 'test';

    return expose ? { aceite: true, dev_token: token } : { aceite: true };
  }

  async verificarMagicLink(token: string) {
    const recent = await this.prisma.desafioAutenticacao.findMany({
      where: {
        consumidoEm: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    let matchedId: string | undefined;
    let email: string | undefined;

    for (const row of recent) {
      const ok = await bcrypt.compare(token, row.tokenHash);
      if (ok) {
        matchedId = row.id;
        email = row.email;
        break;
      }
    }

    if (!matchedId || !email) {
      throw new UnauthorizedException({
        codigo: 'UNAUTHORIZED',
        mensagem: 'Token inválido ou expirado.',
      });
    }

    await this.prisma.desafioAutenticacao.update({
      where: { id: matchedId },
      data: { consumidoEm: new Date() },
    });

    const utilizador = await this.prisma.utilizador.findUnique({
      where: { email },
      include: { pessoa: true },
    });

    if (!utilizador?.activo) {
      throw new UnauthorizedException({
        codigo: 'UNAUTHORIZED',
        mensagem: 'Utilizador inactivo.',
      });
    }

    return this.buildSessionResponse(utilizador.id, utilizador.email, utilizador.pessoaId);
  }

  async getSessao(utilizadorId: string, contextoHeader?: McfcContexto) {
    const utilizador = await this.prisma.utilizador.findUnique({
      where: { id: utilizadorId },
    });
    if (!utilizador?.activo) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Utilizador não encontrado.',
      });
    }
    return this.buildSessionResponse(
      utilizador.id,
      utilizador.email,
      utilizador.pessoaId,
      contextoHeader,
      false,
    );
  }

  async getMenuSessao(utilizadorId: string, contextoHeader?: McfcContexto) {
    const utilizador = await this.prisma.utilizador.findUnique({
      where: { id: utilizadorId },
    });
    if (!utilizador?.activo) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Utilizador não encontrado.',
      });
    }
    const contexto = await this.policy.getPersistedContexto(utilizadorId);
    const merged = contextoHeader
      ? { ...contexto, ...contextoHeader }
      : contexto;
    const capabilities = await this.policy.getEffectiveCapabilities(
      utilizadorId,
      merged,
    );
    return {
      sucesso: true as const,
      dados: {
        grupos: filterNavByCapabilities(capabilities),
        capabilities,
      },
    };
  }

  async definirContextoActivo(utilizadorId: string, dto: McfcContextoDto) {
    const contexto: McfcContexto = { ...dto };
    await this.policy.setPersistedContexto(utilizadorId, contexto);
    return {
      sucesso: true as const,
      dados: contexto,
    };
  }

  private async buildSessionResponse(
    utilizadorId: string,
    email: string,
    pessoaId: string | null,
    contextoHeader?: McfcContexto,
    includeToken = true,
  ) {
    const contexto = await this.policy.getPersistedContexto(utilizadorId);
    const merged = contextoHeader
      ? { ...contexto, ...contextoHeader }
      : contexto;
    const capabilities = await this.policy.getEffectiveCapabilities(
      utilizadorId,
      merged,
    );

    const access_token = includeToken
      ? await this.jwt.signAsync({ sub: utilizadorId, email })
      : undefined;

    return {
      sucesso: true as const,
      dados: {
        ...(access_token ? { access_token } : {}),
        utilizador: {
          id: utilizadorId,
          pessoa_id: pessoaId ?? undefined,
          email,
          activo: true,
        },
        capabilities,
        contexto_activo: merged,
      },
    };
  }
}
