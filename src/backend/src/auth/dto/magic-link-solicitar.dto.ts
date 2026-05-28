import { IsEmail } from 'class-validator';

export class MagicLinkSolicitarDto {
  @IsEmail()
  email!: string;
}
