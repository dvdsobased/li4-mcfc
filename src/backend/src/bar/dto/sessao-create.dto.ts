import { IsNumberString, IsOptional, IsUUID } from 'class-validator';

export class SessaoCreateDto {
  @IsNumberString()
  fundo_maneio!: string;

  @IsOptional()
  @IsUUID()
  evento_campo_id?: string;
}
