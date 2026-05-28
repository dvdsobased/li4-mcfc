import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

export class ExercicioEventoItemDto {
  @IsUUID()
  exercicio_id!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  posicao_sessao?: number;

  @IsOptional()
  @IsString()
  notas?: string;
}

export class ExercicioEventoAnexarDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExercicioEventoItemDto)
  exercicios!: ExercicioEventoItemDto[];
}
