import {
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { VisibilidadeAnalise } from '@prisma/client';

export class EsquemaCreateDto {
  @IsString()
  @MaxLength(200)
  titulo!: string;

  @IsUUID()
  tipo_situacao_id!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  adversario_label?: string;

  @IsOptional()
  @IsEnum(VisibilidadeAnalise)
  visibilidade?: VisibilidadeAnalise;

  @IsOptional()
  @IsUUID()
  evento_campo_id?: string;

  @IsOptional()
  @IsObject()
  payload?: Record<string, unknown>;
}
