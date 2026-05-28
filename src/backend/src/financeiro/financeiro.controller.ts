import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { FinanceiroService } from './financeiro.service';
import { RequireCapability } from '../common/decorators/require-capability.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../common/types/api-envelope';
import { parseMcfcContextoHeader } from '../common/utils/mcfc-contexto';
import { LancamentoCreateDto } from './dto/lancamento-create.dto';
import { LancamentosListQueryDto } from './dto/lancamentos-list-query.dto';
import { ConciliacaoListQueryDto } from './dto/conciliacao-list-query.dto';
import { ExportacaoTocCreateDto } from './dto/exportacao-toc-create.dto';
import { LembreteDevedorDto } from './dto/lembrete-devedor.dto';
import { ReconciliarItemDto } from './dto/reconciliar-item.dto';
import { RelatorioAgQueryDto } from './dto/relatorio-ag-query.dto';

@Controller('financeiro')
export class FinanceiroController {
  constructor(private readonly financeiro: FinanceiroService) {}

  @Get('contas-correntes')
  @RequireCapability('fin.conta.listar')
  async listContas() {
    const result = await this.financeiro.listContasCorrentes();
    return { sucesso: true, ...result };
  }

  @Get('contas-correntes/:id')
  @RequireCapability('fin.conta.ler')
  async getConta(@Param('id', ParseUUIDPipe) id: string) {
    const dados = await this.financeiro.getContaCorrenteById(id);
    return { sucesso: true, dados };
  }

  @Get('lancamentos')
  @RequireCapability('fin.lancamento.listar')
  async listLancamentos(
    @Query() query: LancamentosListQueryDto,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const result = await this.financeiro.listLancamentos(query, ctx);
    return { sucesso: true, ...result };
  }

  @Post('lancamentos')
  @HttpCode(HttpStatus.CREATED)
  @RequireCapability('fin.lancamento.criar')
  async createLancamento(
    @CurrentUser() user: JwtPayload,
    @Body() dto: LancamentoCreateDto,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.financeiro.createLancamento(dto, user.sub, ctx);
    return { sucesso: true, dados };
  }

  @Post('lancamentos/:id/validar')
  @HttpCode(HttpStatus.OK)
  @RequireCapability('fin.lancamento.validar')
  async validarLancamento(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const dados = await this.financeiro.validarLancamento(id, user.sub);
    return { sucesso: true, dados };
  }

  @Get('conciliacao/itens')
  @RequireCapability('fin.conciliacao.listar')
  async listConciliacao(@Query() query: ConciliacaoListQueryDto) {
    const dados = await this.financeiro.listItensConciliacao(query);
    return { sucesso: true, dados };
  }

  @Post('conciliacao/itens/:id/reconciliar')
  @HttpCode(HttpStatus.OK)
  @RequireCapability('fin.conciliacao.reconciliar')
  async reconciliar(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReconciliarItemDto,
  ) {
    const dados = await this.financeiro.reconciliarItem(id, user.sub, dto);
    return { sucesso: true, dados };
  }

  @Post('exportacoes/toc')
  @HttpCode(HttpStatus.ACCEPTED)
  @RequireCapability('fin.exportacao.toc')
  async exportarToc(
    @CurrentUser() user: JwtPayload,
    @Body() dto: ExportacaoTocCreateDto,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.financeiro.exportarToc(dto, user.sub, ctx);
    return { sucesso: true, dados };
  }

  @Post('devedores/lembretes')
  @HttpCode(HttpStatus.ACCEPTED)
  @RequireCapability('fin.lembrete.enviar')
  async lembrete(
    @CurrentUser() user: JwtPayload,
    @Body() dto: LembreteDevedorDto,
  ) {
    const dados = await this.financeiro.enviarLembrete(dto, user.sub);
    return { sucesso: true, dados };
  }

  /** UC-FIN-06 — relatório Assembleia Geral. */
  @Get('relatorios/ag')
  @RequireCapability('fin.relatorio.ag.gerar')
  async relatorioAg(@Query() query: RelatorioAgQueryDto) {
    const dados = await this.financeiro.gerarRelatorioAg(query);
    return { sucesso: true, dados };
  }
}
