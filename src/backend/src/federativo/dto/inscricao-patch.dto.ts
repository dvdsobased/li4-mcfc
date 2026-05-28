import { IsEnum, IsOptional, IsString } from 'class-validator';
import { EstadoInscricaoDto } from './inscricao-create.dto';

export class InscricaoPatchDto {
  @IsOptional()
  @IsEnum(EstadoInscricaoDto)
  estado?: EstadoInscricaoDto;

  @IsOptional()
  @IsString()
  numero_federado?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;
}
