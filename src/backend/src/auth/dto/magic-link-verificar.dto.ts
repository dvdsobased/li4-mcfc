import { IsString, MinLength } from 'class-validator';

export class MagicLinkVerificarDto {
  @IsString()
  @MinLength(16)
  token!: string;
}
