import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { EstadoPagamento } from '@prisma/client';

export class PagamentosListQueryDto {
  @IsOptional()
  @IsUUID()
  temporada_id?: string;

  @IsOptional()
  @IsUUID()
  contexto_pagamento_id?: string;

  @IsOptional()
  @IsEnum(EstadoPagamento)
  estado?: EstadoPagamento;
}
