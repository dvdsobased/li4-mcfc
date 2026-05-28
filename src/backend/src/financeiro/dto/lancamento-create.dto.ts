import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
} from 'class-validator';
import { SentidoFinanceiro } from '@prisma/client';

export class LancamentoCreateDto {
  @IsString()
  @Matches(/^\d+(\.\d{1,2})?$/)
  valor!: string;

  @IsEnum(SentidoFinanceiro)
  sentido!: SentidoFinanceiro;

  @IsUUID()
  categoria_id!: string;

  @IsUUID()
  centro_custo_id!: string;

  @IsOptional()
  @IsUUID()
  conta_corrente_id?: string;

  @IsOptional()
  @IsString()
  descricao?: string;

  @IsOptional()
  @IsDateString()
  data_movimento?: string;

  @IsOptional()
  @IsDateString()
  data_imputacao?: string;
}
