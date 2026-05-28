import { IsOptional, IsUUID } from 'class-validator';

export class LancamentosListQueryDto {
  @IsOptional()
  @IsUUID()
  temporada_id?: string;

  @IsOptional()
  @IsUUID()
  estado_ciclo_id?: string;
}
