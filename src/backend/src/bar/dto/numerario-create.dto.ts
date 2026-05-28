import { IsNumberString } from 'class-validator';

export class NumerarioCreateDto {
  @IsNumberString()
  valor!: string;
}
