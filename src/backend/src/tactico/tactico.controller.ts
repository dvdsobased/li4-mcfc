import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { TacticoService } from './tactico.service';
import { RequireCapability } from '../common/decorators/require-capability.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../common/types/api-envelope';
import { EsquemaCreateDto } from './dto/esquema-create.dto';
import { EsquemaPatchDto } from './dto/esquema-patch.dto';
import { ExercicioCreateDto } from './dto/exercicio-create.dto';
import { ExercicioPatchDto } from './dto/exercicio-patch.dto';
import { ExercicioEventoAnexarDto } from './dto/exercicio-evento-anexar.dto';

@Controller()
export class TacticoController {
  constructor(private readonly tactico: TacticoService) {}

  @Get('tatica/esquemas')
  @RequireCapability('trn.esquema.listar')
  async listEsquemas() {
    const dados = await this.tactico.listEsquemas();
    return { sucesso: true, dados };
  }

  @Post('tatica/esquemas')
  @HttpCode(HttpStatus.CREATED)
  @RequireCapability('trn.esquema.criar')
  async createEsquema(
    @CurrentUser() user: JwtPayload,
    @Body() dto: EsquemaCreateDto,
  ) {
    const dados = await this.tactico.createEsquema(user.sub, dto);
    return { sucesso: true, dados };
  }

  @Get('tatica/esquemas/:id')
  @RequireCapability('trn.esquema.ler')
  async getEsquema(@Param('id', ParseUUIDPipe) id: string) {
    const dados = await this.tactico.getEsquema(id);
    return { sucesso: true, dados };
  }

  @Patch('tatica/esquemas/:id')
  @RequireCapability('trn.esquema.editar')
  async patchEsquema(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: EsquemaPatchDto,
  ) {
    const dados = await this.tactico.patchEsquema(id, dto);
    return { sucesso: true, dados };
  }

  @Delete('tatica/esquemas/:id')
  @HttpCode(HttpStatus.OK)
  @RequireCapability('trn.esquema.eliminar')
  async deleteEsquema(@Param('id', ParseUUIDPipe) id: string) {
    const dados = await this.tactico.deleteEsquema(id);
    return { sucesso: true, dados };
  }

  @Get('tatica/exercicios')
  @RequireCapability('trn.exercicio.listar')
  async listExercicios() {
    const dados = await this.tactico.listExercicios();
    return { sucesso: true, dados };
  }

  @Post('tatica/exercicios')
  @HttpCode(HttpStatus.CREATED)
  @RequireCapability('trn.exercicio.criar')
  async createExercicio(
    @CurrentUser() user: JwtPayload,
    @Body() dto: ExercicioCreateDto,
  ) {
    const dados = await this.tactico.createExercicio(user.sub, dto);
    return { sucesso: true, dados };
  }

  @Get('tatica/exercicios/:id')
  @RequireCapability('trn.exercicio.ler')
  async getExercicio(@Param('id', ParseUUIDPipe) id: string) {
    const dados = await this.tactico.getExercicio(id);
    return { sucesso: true, dados };
  }

  @Patch('tatica/exercicios/:id')
  @RequireCapability('trn.exercicio.editar')
  async patchExercicio(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ExercicioPatchDto,
  ) {
    const dados = await this.tactico.patchExercicio(id, dto);
    return { sucesso: true, dados };
  }

  @Delete('tatica/exercicios/:id')
  @HttpCode(HttpStatus.OK)
  @RequireCapability('trn.exercicio.eliminar')
  async deleteExercicio(@Param('id', ParseUUIDPipe) id: string) {
    const dados = await this.tactico.deleteExercicio(id);
    return { sucesso: true, dados };
  }

  @Get('campo/eventos/:id/exercicios')
  @RequireCapability('trn.exercicio_evento.ler')
  async listExerciciosEvento(@Param('id', ParseUUIDPipe) id: string) {
    const dados = await this.tactico.listExerciciosEvento(id);
    return { sucesso: true, dados };
  }

  @Post('campo/eventos/:id/exercicios')
  @HttpCode(HttpStatus.CREATED)
  @RequireCapability('trn.exercicio_evento.anexar')
  async anexarExercicios(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ExercicioEventoAnexarDto,
  ) {
    const dados = await this.tactico.anexarExerciciosEvento(id, dto);
    return { sucesso: true, dados };
  }

  @Delete('campo/eventos/:eventoId/exercicios/:exercicioId')
  @HttpCode(HttpStatus.OK)
  @RequireCapability('trn.exercicio_evento.desanexar')
  async desanexarExercicio(
    @Param('eventoId', ParseUUIDPipe) eventoId: string,
    @Param('exercicioId', ParseUUIDPipe) exercicioId: string,
  ) {
    const dados = await this.tactico.desanexarExercicioEvento(eventoId, exercicioId);
    return { sucesso: true, dados };
  }
}
