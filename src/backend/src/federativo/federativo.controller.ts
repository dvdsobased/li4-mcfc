import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { GateFederativoModo } from '@prisma/client';
import { RequireCapability } from '../common/decorators/require-capability.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../common/types/api-envelope';
import { ExportPortalDto } from './dto/export-portal.dto';
import { InscricaoCreateDto } from './dto/inscricao-create.dto';
import { InscricaoPatchDto } from './dto/inscricao-patch.dto';
import { FederativoService } from './federativo.service';

@Controller('federativo')
export class FederativoController {
  constructor(private readonly federativo: FederativoService) {}

  @Post('inscricoes')
  @HttpCode(HttpStatus.CREATED)
  @RequireCapability('federativo.inscricao.criar')
  async criarInscricao(@Body() body: InscricaoCreateDto) {
    const dados = await this.federativo.criarInscricao(body);
    return { sucesso: true, dados };
  }

  @Get('inscricoes')
  @RequireCapability('federativo.inscricao.ler')
  async listar(
    @Query('temporada_id') temporadaId?: string,
    @Query('escalao_id') escalaoId?: string,
  ) {
    const dados = await this.federativo.listarInscricoes(temporadaId, escalaoId);
    return { sucesso: true, dados };
  }

  @Patch('inscricoes/:id')
  @RequireCapability('federativo.inscricao.editar')
  async actualizar(@Param('id') id: string, @Body() body: InscricaoPatchDto) {
    const dados = await this.federativo.actualizarInscricao(id, body);
    return { sucesso: true, dados };
  }

  @Post('exportacoes/portal-af-porto')
  @HttpCode(HttpStatus.CREATED)
  @RequireCapability('federativo.exportacao.gerar')
  async exportarPortal(@Body() body: ExportPortalDto, @CurrentUser() user: JwtPayload) {
    const dados = await this.federativo.exportarPortal(
      body.temporada_id,
      body.escalao_id,
      user.sub,
    );
    return { sucesso: true, dados };
  }

  @Get('exportacoes/portal')
  @RequireCapability('federativo.exportacao.gerar')
  async listarExportacoes(@Query('escalao_id') escalaoId?: string) {
    const dados = await this.federativo.listarInscricoes(undefined, escalaoId);
    return { sucesso: true, dados };
  }
}

@Controller('campo')
export class FichaJogoController {
  constructor(private readonly federativo: FederativoService) {}

  @Post('eventos/:id/ficha-jogo')
  @HttpCode(HttpStatus.CREATED)
  @RequireCapability('federativo.exportacao.gerar')
  async fichaJogo(@Param('id') eventoId: string, @CurrentUser() user: JwtPayload) {
    const dados = await this.federativo.gerarFichaJogo(eventoId, user.sub);
    return { sucesso: true, dados };
  }
}
