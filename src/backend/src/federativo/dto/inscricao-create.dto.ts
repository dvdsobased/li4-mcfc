import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export enum EstadoInscricaoDto {
  rascunho = 'rascunho',
  submetida_externa = 'submetida_externa',
  regularizada = 'regularizada',
  irregular = 'irregular',
  documentacao_em_falta = 'documentacao_em_falta',
}

export class InscricaoCreateDto {
  @IsUUID()
  pessoa_id!: string;

  @IsUUID()
  temporada_id!: string;

  @IsUUID()
  escalao_id!: string;

  @IsOptional()
  @IsEnum(EstadoInscricaoDto)
  estado?: EstadoInscricaoDto;

  @IsOptional()
  @IsString()
  numero_federado?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;
}
