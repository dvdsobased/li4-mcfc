import { IsBoolean, IsOptional, IsUUID } from 'class-validator';

export class McfcContextoDto {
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
  @IsUUID()
  contexto_pagamento_id?: string;

  @IsOptional()
  @IsBoolean()
  global?: boolean;
}
