import { ArrayMinSize, IsArray, IsUUID } from 'class-validator';

export class EntregaCreateDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  pagamento_ids!: string[];
}
