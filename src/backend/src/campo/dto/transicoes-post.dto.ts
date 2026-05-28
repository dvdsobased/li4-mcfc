import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsOptional,
  IsUUID,
} from 'class-validator';

export class TransicoesPostDto {
  @IsUUID()
  escalao_destino_id!: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  atleta_ids!: string[];

  @IsOptional()
  @IsBoolean()
  dry_run?: boolean;
}
