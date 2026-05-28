import { IsBoolean, IsUUID } from 'class-validator';

export class SupervisaoPutDto {
  @IsUUID()
  supervisor_utilizador_id!: string;

  @IsBoolean()
  activa!: boolean;
}
