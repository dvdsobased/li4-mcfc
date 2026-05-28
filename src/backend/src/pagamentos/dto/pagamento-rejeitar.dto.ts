import { IsNotEmpty, IsString } from 'class-validator';

export class PagamentoRejeitarDto {
  @IsString()
  @IsNotEmpty()
  motivo!: string;
}
