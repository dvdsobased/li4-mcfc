import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { EstadoConvocatoria } from '@prisma/client';

export class ConvocatoriaUpsertDto {
  @IsEnum(EstadoConvocatoria)
  estado!: EstadoConvocatoria;

  @IsOptional()
  @IsString()
  mensagem?: string;

  @IsArray()
  @ArrayMinSize(0)
  @IsUUID('4', { each: true })
  atleta_ids!: string[];
}
