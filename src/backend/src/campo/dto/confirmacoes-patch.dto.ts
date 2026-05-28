import { ConfirmacaoConvocatoria } from '@prisma/client';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export class ConfirmacoesPatchDto {
  @IsUUID()
  atleta_id!: string;

  @IsEnum(ConfirmacaoConvocatoria)
  confirmacao!: ConfirmacaoConvocatoria;

  @IsOptional()
  @IsString()
  nota?: string;
}
