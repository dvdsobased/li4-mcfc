import {
  IsDateString,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class AtribuicaoCreateDto {
  @IsUUID()
  utilizador_id!: string;

  @IsString()
  papel_slug!: string;

  @IsOptional()
  @IsUUID()
  temporada_id?: string;

  @IsOptional()
  @IsUUID()
  area_id?: string;

  @IsOptional()
  @IsUUID()
  escalao_id?: string;

  @IsOptional()
  @IsObject()
  scopes?: Record<string, unknown>;

  @IsDateString()
  data_inicio!: string;

  @IsOptional()
  @IsDateString()
  data_fim?: string;

  @IsOptional()
  @IsString()
  justificacao?: string;
}
