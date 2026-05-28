import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { BarService } from './bar.service';
import { RequireCapability } from '../common/decorators/require-capability.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../common/types/api-envelope';
import { SessaoCreateDto } from './dto/sessao-create.dto';
import { DespesaCreateDto } from './dto/despesa-create.dto';
import { MbwayCreateDto } from './dto/mbway-create.dto';
import { NumerarioCreateDto } from './dto/numerario-create.dto';
import { SessaoFecharDto } from './dto/sessao-fechar.dto';

@Controller('bar')
export class BarController {
  constructor(private readonly bar: BarService) {}

  @Get('sessoes')
  @RequireCapability('bar.sessao.ler')
  async listSessoes(@CurrentUser() user: JwtPayload) {
    const lista = await this.bar.listSessoes(user.sub);
    return { sucesso: true, dados: lista.dados };
  }

  @Post('sessoes')
  @RequireCapability('bar.sessao.abrir')
  async createSessao(
    @CurrentUser() user: JwtPayload,
    @Body() body: SessaoCreateDto,
  ) {
    const dados = await this.bar.createSessao(user.sub, body);
    return { sucesso: true, dados };
  }

  @Get('sessoes/:id')
  @RequireCapability('bar.sessao.ler')
  async getSessao(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const dados = await this.bar.getSessaoById(id, user.sub);
    return { sucesso: true, dados };
  }

  @Post('sessoes/:id/despesas')
  @RequireCapability('bar.despesa.criar')
  async createDespesa(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: DespesaCreateDto,
  ) {
    const dados = await this.bar.createDespesa(id, user.sub, body);
    return { sucesso: true, dados };
  }

  @Post('sessoes/:id/mbway')
  @RequireCapability('bar.mbway.declarar')
  async declararMbway(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: MbwayCreateDto,
  ) {
    const dados = await this.bar.declararMbway(id, user.sub, body);
    return { sucesso: true, dados };
  }

  @Post('sessoes/:id/numerario')
  @RequireCapability('bar.numerario.declarar')
  async declararNumerario(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: NumerarioCreateDto,
  ) {
    const dados = await this.bar.declararNumerario(id, user.sub, body);
    return { sucesso: true, dados };
  }

  @Post('sessoes/:id/fechar')
  @RequireCapability('bar.sessao.fechar')
  async fecharSessao(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SessaoFecharDto,
  ) {
    const dados = await this.bar.fecharSessao(id, user.sub, body);
    return { sucesso: true, dados };
  }
}
