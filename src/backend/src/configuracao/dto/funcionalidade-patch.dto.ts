import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsString, ValidateNested } from 'class-validator';

export class FuncionalidadePatchItemDto {
  @IsString()
  slug!: string;

  @IsBoolean()
  activa!: boolean;
}

export class FuncionalidadesPatchDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FuncionalidadePatchItemDto)
  flags!: FuncionalidadePatchItemDto[];
}
