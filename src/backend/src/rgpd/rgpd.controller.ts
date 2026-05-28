import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { RequireCapability } from '../common/decorators/require-capability.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../common/types/api-envelope';
import { PedidoRgpdCreateDto } from './dto/pedido-rgpd-create.dto';
import { SupervisaoPutDto } from './dto/supervisao-put.dto';
import { RgpdService } from './rgpd.service';

@Controller()
export class RgpdController {
  constructor(private readonly rgpd: RgpdService) {}

  @Post('privacidade/pedido')
  @HttpCode(HttpStatus.CREATED)
  @RequireCapability('rgpd.pedido.criar')
  async criarPedido(@Body() body: PedidoRgpdCreateDto, @CurrentUser() user: JwtPayload) {
    const dados = await this.rgpd.criarPedido(body, user.sub);
    return { sucesso: true, dados };
  }

  @Get('privacidade/exportacoes/:id')
  @RequireCapability('rgpd.exportacao.ler')
  async obterExportacao(@Param('id') id: string) {
    const dados = await this.rgpd.obterExportacao(id);
    return { sucesso: true, dados };
  }

  @Put('pessoas/:id/supervisao')
  @RequireCapability('rgpd.supervisao.gerir')
  async supervisao(
    @Param('id') pessoaId: string,
    @Body() body: SupervisaoPutDto,
  ) {
    const dados = await this.rgpd.definirSupervisao(pessoaId, body);
    return { sucesso: true, dados };
  }

  @Get('rgpd/conformidade')
  @RequireCapability('rgpd.conformidade.consultar')
  async conformidade() {
    const dados = await this.rgpd.conformidade();
    return { sucesso: true, dados };
  }

  @Post('privacidade/retencao/executar')
  @HttpCode(HttpStatus.CREATED)
  @RequireCapability('rgpd.retencao.executar')
  async executarRetencao(@CurrentUser() user: JwtPayload) {
    const dados = await this.rgpd.executarRetencao(user.sub);
    return { sucesso: true, dados };
  }
}
