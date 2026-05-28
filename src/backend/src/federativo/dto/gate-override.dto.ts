import { IsString, MinLength } from 'class-validator';

export class GateOverrideDto {
  @IsString()
  @MinLength(5)
  justificacao!: string;
}
