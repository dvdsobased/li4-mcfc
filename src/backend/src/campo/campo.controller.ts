import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CampoService } from './campo.service';
import { RequireCapability } from '../common/decorators/require-capability.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../common/types/api-envelope';
import { parseMcfcContextoHeader } from '../common/utils/mcfc-contexto';
import { PresencasPutDto } from './dto/presencas-put.dto';
import { ConvocatoriaUpsertDto } from './dto/convocatoria-upsert.dto';
import { ConfirmacoesPatchDto } from './dto/confirmacoes-patch.dto';
import { TransicoesPostDto } from './dto/transicoes-post.dto';
import { BoleiaCreateDto } from './dto/boleia-create.dto';
import { PolicyService } from '../policy/policy.service';
import { PrismaService } from '../prisma/prisma.service';

@Controller('campo')
export class CampoController {
  constructor(
    private readonly campo: CampoService,
    private readonly policy: PolicyService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('eventos')
  @RequireCapability('campo.evento.listar')
  async listEventos(@Headers('x-mcfc-contexto') contextoHeader?: string) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.campo.listEventos(ctx);
    return { sucesso: true, dados };
  }

  @Get('eventos/:id')
  @RequireCapability('campo.evento.ler')
  async getEvento(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.campo.getEventoById(id, ctx);
    return { sucesso: true, dados };
  }

  @Get('eventos/:id/presencas')
  @RequireCapability('campo.presenca.registar')
  async listPresencas(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.campo.listPresencas(id, ctx);
    return { sucesso: true, dados };
  }

  @Put('eventos/:id/presencas')
  @RequireCapability('campo.presenca.registar')
  async putPresencas(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: PresencasPutDto,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.campo.putPresencas(id, user.sub, body, ctx);
    return { sucesso: true, dados };
  }

  @Get('eventos/:id/convocatoria')
  @RequireCapability('campo.convocatoria.ler')
  async getConvocatoria(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.campo.getConvocatoria(id, ctx);
    return { sucesso: true, dados };
  }

  @Put('eventos/:id/convocatoria')
  @RequireCapability('campo.convocatoria.editar')
  async putConvocatoria(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ConvocatoriaUpsertDto,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.campo.putConvocatoria(id, body, ctx);
    return { sucesso: true, dados };
  }

  @Patch('eventos/:id/confirmacoes')
  @RequireCapability('campo.convocatoria.confirmar')
  async patchConfirmacoes(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ConfirmacoesPatchDto,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const atletaScope = await this.resolveAtletaIdsScope(user.sub, ctx);
    const dados = await this.campo.patchConfirmacoes(
      id,
      user.sub,
      body,
      ctx,
      atletaScope,
    );
    return { sucesso: true, dados };
  }

  @Get('escaloes/:id/relatorio')
  @RequireCapability('campo.formacao.relatorio')
  async getRelatorioEscalao(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.campo.getRelatorioEscalao(id, ctx);
    return { sucesso: true, dados };
  }

  @Post('transicoes')
  @RequireCapability('campo.transicao.executar')
  async postTransicoes(
    @Body() body: TransicoesPostDto,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.campo.postTransicoes(body, ctx);
    return { sucesso: true, dados };
  }

  @Get('boleias')
  @RequireCapability('campo.boleia.ler')
  async listBoleias(
    @Query('evento_id') eventoId: string | undefined,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.campo.listBoleias(eventoId, ctx);
    return { sucesso: true, dados };
  }

  @Post('boleias')
  @RequireCapability('campo.boleia.criar')
  async createBoleia(
    @CurrentUser() user: JwtPayload,
    @Body() body: BoleiaCreateDto,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.campo.createBoleia(user.sub, body, ctx);
    return { sucesso: true, dados };
  }

  private async resolveAtletaIdsScope(
    utilizadorId: string,
    contexto: ReturnType<typeof parseMcfcContextoHeader>,
  ): Promise<string[] | undefined> {
    const caps = await this.policy.getEffectiveCapabilities(
      utilizadorId,
      contexto ?? {},
    );
    if (
      caps.some((c) =>
        ['campo.convocatoria.editar', 'campo.formacao.relatorio'].includes(c),
      )
    ) {
      return undefined;
    }

    const hoje = new Date();
    hoje.setUTCHours(0, 0, 0, 0);
    const atrib = await this.prisma.atribuicaoPapel.findFirst({
      where: {
        utilizadorId,
        dataInicio: { lte: hoje },
        OR: [{ dataFim: null }, { dataFim: { gte: hoje } }],
        papel: { slug: 'encarregado_educacao' },
      },
    });
    const scopes = (atrib?.scopes as { atleta_ids?: string[] }) ?? {};
    return scopes.atleta_ids?.length ? scopes.atleta_ids : undefined;
  }
}
