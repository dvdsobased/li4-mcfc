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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { PagamentosService } from './pagamentos.service';
import { ComprovativoStorageService } from './comprovativo-storage.service';
import { RequireCapability } from '../common/decorators/require-capability.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../common/types/api-envelope';
import { parseMcfcContextoHeader } from '../common/utils/mcfc-contexto';
import { PagamentosListQueryDto } from './dto/pagamentos-list-query.dto';
import { PagamentoRejeitarDto } from './dto/pagamento-rejeitar.dto';
import { PagamentoCreateDto } from './dto/pagamento-create.dto';
import { EntregaCreateDto } from './dto/entrega-create.dto';

@Controller('pagamentos')
export class PagamentosController {
  constructor(
    private readonly pagamentos: PagamentosService,
    private readonly comprovativoStorage: ComprovativoStorageService,
  ) {}

  @Get('contextos')
  @RequireCapability('pag.contexto.listar')
  async listContextos() {
    const dados = await this.pagamentos.listContextos();
    return { sucesso: true, dados };
  }

  @Get('entregas')
  @RequireCapability('pag.entrega.listar')
  async listEntregas(@CurrentUser() user: JwtPayload) {
    const dados = await this.pagamentos.listEntregas(user.sub);
    return { sucesso: true, dados };
  }

  @Post('entregas')
  @HttpCode(HttpStatus.CREATED)
  @RequireCapability('pag.entrega.criar')
  async createEntrega(
    @CurrentUser() user: JwtPayload,
    @Body() dto: EntregaCreateDto,
  ) {
    const dados = await this.pagamentos.createEntrega(dto, user.sub);
    return { sucesso: true, dados };
  }

  @Post('entregas/:id/fechar')
  @HttpCode(HttpStatus.OK)
  @RequireCapability('pag.entrega.fechar')
  async fecharEntrega(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const dados = await this.pagamentos.fecharEntrega(id, user.sub);
    return { sucesso: true, dados };
  }

  @Get('quotas-escalao')
  @RequireCapability('pag.pagamento.listar')
  async quotasEscalao(@Headers('x-mcfc-contexto') contextoHeader?: string) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.pagamentos.getQuotasEscalaoDashboard(ctx);
    return { sucesso: true, dados };
  }

  @Get()
  @RequireCapability('pag.pagamento.listar')
  async listPagamentos(
    @CurrentUser() user: JwtPayload,
    @Query() query: PagamentosListQueryDto,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const result = await this.pagamentos.listPagamentos(user.sub, query, ctx);
    return { sucesso: true, ...result };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequireCapability('pag.pagamento.criar')
  async createPagamento(
    @CurrentUser() user: JwtPayload,
    @Body() dto: PagamentoCreateDto,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader) ?? {};
    const dados = await this.pagamentos.createPagamento(dto, user.sub, ctx);
    return { sucesso: true, dados };
  }

  @Get(':id')
  @RequireCapability('pag.pagamento.ler')
  async getById(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const dados = await this.pagamentos.getPagamentoById(id, user.sub);
    return { sucesso: true, dados };
  }

  @Post(':id/comprovativo')
  @HttpCode(HttpStatus.OK)
  @RequireCapability('pag.pagamento.comprovativo')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadComprovativo(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const comprovativoUrl =
      await this.comprovativoStorage.saveComprovativo(file);
    const dados = await this.pagamentos.attachComprovativo(
      id,
      comprovativoUrl,
      user.sub,
    );
    return { sucesso: true, dados };
  }

  @Post(':id/validar')
  @HttpCode(HttpStatus.OK)
  @RequireCapability('pag.pagamento.validar')
  async validar(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const dados = await this.pagamentos.validar(id, user.sub);
    return { sucesso: true, dados };
  }

  @Post(':id/rejeitar')
  @HttpCode(HttpStatus.OK)
  @RequireCapability('pag.pagamento.rejeitar')
  async rejeitar(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PagamentoRejeitarDto,
  ) {
    const dados = await this.pagamentos.rejeitar(id, user.sub, dto.motivo);
    return { sucesso: true, dados };
  }
}
