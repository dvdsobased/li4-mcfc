import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class BoleiaCreateDto {
  @IsUUID()
  evento_id!: string;

  @IsOptional()
  @IsUUID()
  atleta_beneficiario_id?: string;

  @IsInt()
  @Min(1)
  lugares!: number;

  @IsOptional()
  @IsString()
  local_encontro?: string;

  @IsOptional()
  @IsString()
  nota?: string;

  @IsBoolean()
  aceitar_disclaimer!: boolean;
}
