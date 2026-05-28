import { IsOptional, IsString } from 'class-validator';

export class RelatorioAgQueryDto {
  @IsOptional()
  @IsString()
  desde?: string;

  @IsOptional()
  @IsString()
  ate?: string;
}
