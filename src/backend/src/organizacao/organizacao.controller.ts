import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { OrganizacaoService } from './organizacao.service';
import { TemporadaService } from './temporada.service';
import { RequireCapability } from '../common/decorators/require-capability.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../common/types/api-envelope';
import { parseMcfcContextoHeader } from '../common/utils/mcfc-contexto';
import { AtribuicaoCreateDto } from './dto/atribuicao-create.dto';
import { TemporadaAbrirDto } from './dto/temporada-abrir.dto';

@Controller()
export class OrganizacaoController {
  constructor(
    private readonly organizacao: OrganizacaoService,
    private readonly temporadas: TemporadaService,
  ) {}

  @Get('organizacao/papeis')
  @RequireCapability('org.papel.ler')
  async listPapeis() {
    const dados = await this.organizacao.listPapeis();
    return { sucesso: true, dados };
  }

  @Get('organizacao/atribuicoes')
  @RequireCapability('org.papel.ler')
  async listAtribuicoes(@Query('temporada_id') temporadaId?: string) {
    const dados = await this.organizacao.listAtribuicoes(temporadaId);
    return { sucesso: true, dados };
  }

  @Post('organizacao/atribuicoes')
  @HttpCode(HttpStatus.CREATED)
  @RequireCapability('org.papel.atribuir')
  async createAtribuicao(
    @CurrentUser() user: JwtPayload,
    @Body() dto: AtribuicaoCreateDto,
  ) {
    const dados = await this.organizacao.createAtribuicao(user.sub, dto);
    return { sucesso: true, dados };
  }

  @Delete('organizacao/atribuicoes/:id')
  @HttpCode(HttpStatus.OK)
  @RequireCapability('org.papel.revogar')
  async revogarAtribuicao(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const dados = await this.organizacao.revogarAtribuicao(user.sub, id);
    return { sucesso: true, dados };
  }

  @Get('organizacao/visao-global')
  @RequireCapability('org.visao.global')
  async visaoGlobal(@Headers('x-mcfc-contexto') contextoHeader?: string) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.organizacao.visaoGlobal(ctx);
    return { sucesso: true, dados };
  }

  @Get('organizacao/operadores-bar')
  @RequireCapability('org.bar.pool.ler')
  async listOperadoresBar() {
    const dados = await this.organizacao.listOperadoresBar();
    return { sucesso: true, dados };
  }

  @Get('organizacao/areas')
  @RequireCapability('org.papel.ler')
  async listAreas() {
    const dados = await this.organizacao.listAreas();
    return { sucesso: true, dados };
  }

  @Get('temporadas')
  @RequireCapability('temporada.listar')
  async listTemporadas() {
    const dados = await this.temporadas.listar();
    return { sucesso: true, dados };
  }

  @Get('temporadas/activa')
  @RequireCapability('temporada.listar')
  async temporadaActiva() {
    const dados = await this.temporadas.obterActiva();
    return { sucesso: true, dados };
  }

  @Post('temporadas/abrir/dry-run')
  @HttpCode(HttpStatus.OK)
  @RequireCapability('temporada.abrir')
  async dryRunAbrir(
    @CurrentUser() user: JwtPayload,
    @Body() dto: TemporadaAbrirDto,
  ) {
    const dados = await this.temporadas.simularAbertura(user.sub, dto);
    return { sucesso: true, dados };
  }

  @Post('temporadas/abrir')
  @HttpCode(HttpStatus.CREATED)
  @RequireCapability('temporada.abrir')
  async abrirTemporada(
    @CurrentUser() user: JwtPayload,
    @Body() dto: TemporadaAbrirDto,
  ) {
    const dados = await this.temporadas.executarAbertura(user.sub, dto);
    return { sucesso: true, dados };
  }
}
