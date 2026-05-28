import { IsOptional, IsString } from 'class-validator';

export class ReconciliarItemDto {
  @IsOptional()
  @IsString()
  nota_divergencia?: string;
}
