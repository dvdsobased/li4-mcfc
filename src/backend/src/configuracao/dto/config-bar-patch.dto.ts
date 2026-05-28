import { IsObject, IsOptional, IsString } from 'class-validator';

export class ConfigBarPatchDto {
  @IsOptional()
  @IsString()
  nome_estabelecimento?: string;

  @IsOptional()
  @IsObject()
  parametros?: Record<string, unknown>;
}
