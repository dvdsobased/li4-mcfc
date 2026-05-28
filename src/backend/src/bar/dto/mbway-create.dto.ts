import { IsNumberString, IsString, MaxLength } from 'class-validator';

export class MbwayCreateDto {
  @IsString()
  @MaxLength(20)
  telemovel!: string;

  @IsNumberString()
  valor!: string;
}
