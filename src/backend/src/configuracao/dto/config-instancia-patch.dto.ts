import { IsObject, IsOptional, IsString } from 'class-validator';

export class ConfigInstanciaPatchDto {
  @IsOptional()
  @IsString()
  nome_clube?: string;

  @IsOptional()
  @IsString()
  logo_url?: string;

  @IsOptional()
  @IsString()
  iban?: string;

  @IsOptional()
  @IsString()
  morada?: string;

  @IsOptional()
  @IsObject()
  parametros_rigor?: Record<string, unknown>;

  @IsOptional()
  @IsObject()
  parametros_auditoria?: Record<string, unknown>;

  @IsOptional()
  @IsObject()
  parametros_backup?: Record<string, unknown>;
}
