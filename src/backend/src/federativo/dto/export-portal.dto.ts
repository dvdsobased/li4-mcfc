import { IsUUID } from 'class-validator';

export class ExportPortalDto {
  @IsUUID()
  temporada_id!: string;

  @IsUUID()
  escalao_id!: string;
}
