import { IsNumberString, IsOptional } from 'class-validator';

export class SessaoFecharDto {
  @IsNumberString()
  numerario_caixa!: string;

  @IsOptional()
  @IsNumberString()
  ajuste_fundo_maneio?: string;
}
