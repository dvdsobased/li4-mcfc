import { IsDateString, IsOptional, IsUUID } from 'class-validator';

export class ExportacaoTocCreateDto {
  @IsOptional()
  @IsUUID()
  temporada_id?: string;

  @IsOptional()
  @IsDateString()
  periodo_inicio?: string;

  @IsOptional()
  @IsDateString()
  periodo_fim?: string;
}
