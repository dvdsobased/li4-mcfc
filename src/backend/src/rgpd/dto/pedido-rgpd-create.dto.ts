import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export enum TipoPedidoRgpdDto {
  acesso = 'acesso',
  portabilidade = 'portabilidade',
  conformidade = 'conformidade',
}

export class PedidoRgpdCreateDto {
  @IsEnum(TipoPedidoRgpdDto)
  tipo!: TipoPedidoRgpdDto;

  @IsUUID()
  pessoa_id!: string;

  @IsOptional()
  @IsString()
  descricao?: string;
}
