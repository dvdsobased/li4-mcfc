import {
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { VisibilidadeAnalise } from '@prisma/client';

export class ExercicioPatchDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  titulo?: string;

  @IsOptional()
  @IsString()
  descricao?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  duracao_min?: number;

  @IsOptional()
  @IsUUID()
  categoria_id?: string;

  @IsOptional()
  @IsString()
  foco?: string;

  @IsOptional()
  @IsEnum(VisibilidadeAnalise)
  visibilidade?: VisibilidadeAnalise;

  @IsOptional()
  @IsObject()
  payload?: Record<string, unknown>;
}
