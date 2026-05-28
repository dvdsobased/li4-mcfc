import { IsNumberString, IsOptional, IsString, MaxLength } from 'class-validator';

export class DespesaCreateDto {
  @IsString()
  categoria_slug!: string;

  @IsNumberString()
  valor!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  descricao?: string;
}
