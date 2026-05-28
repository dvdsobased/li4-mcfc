import { CanalPagamento } from '@prisma/client';
import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
} from 'class-validator';

export class PagamentoCreateDto {
  @IsUUID()
  contexto_pagamento_id!: string;

  @IsUUID()
  pagador_pessoa_id!: string;

  @IsOptional()
  @IsUUID()
  pd_utilizador_id?: string;

  @IsString()
  @Matches(/^\d+(\.\d{1,2})?$/, {
    message: 'valor deve ser decimal com até 2 casas',
  })
  valor!: string;

  @IsEnum(CanalPagamento)
  canal!: CanalPagamento;

  @IsOptional()
  @IsString()
  periodo_referencia?: string;
}
