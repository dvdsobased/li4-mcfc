import { IsEnum, IsOptional } from 'class-validator';
import { EstadoConciliacao } from '@prisma/client';

export class ConciliacaoListQueryDto {
  @IsOptional()
  @IsEnum(EstadoConciliacao)
  estado?: EstadoConciliacao;
}
