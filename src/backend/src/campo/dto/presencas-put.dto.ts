import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsUUID,
  ValidateNested,
} from 'class-validator';

export class PresencaItemDto {
  @IsUUID()
  atleta_id!: string;

  @IsBoolean()
  presente!: boolean;
}

export class PresencasPutDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PresencaItemDto)
  presencas!: PresencaItemDto[];
}
