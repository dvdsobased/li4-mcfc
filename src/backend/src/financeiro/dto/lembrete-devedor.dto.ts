import { IsBoolean, IsOptional, IsUUID } from 'class-validator';

export class LembreteDevedorDto {
  @IsUUID()
  conta_corrente_id!: string;

  @IsOptional()
  @IsBoolean()
  preview_apenas?: boolean;
}
