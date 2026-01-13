import { IsUUID, IsInt, Min, IsString, IsOptional, MaxLength } from 'class-validator';

export class CreatePaymentDto {
  @IsUUID()
  appointmentId: string;

  @IsInt()
  @Min(0)
  amount: number;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  paymentMethod?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  status?: string;
}

