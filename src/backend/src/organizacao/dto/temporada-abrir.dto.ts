import { IsDateString, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class TemporadaAbrirDto {
  @IsString()
  @MaxLength(32)
  nome!: string;

  @IsDateString()
  data_inicio!: string;

  @IsOptional()
  @IsDateString()
  data_fim?: string;

  @IsOptional()
  @IsUUID()
  simulacao_id?: string;
}
