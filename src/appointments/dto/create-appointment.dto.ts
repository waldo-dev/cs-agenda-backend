import { IsUUID, IsString, IsOptional, IsDateString, MaxLength } from 'class-validator';

export class CreateAppointmentDto {
  @IsUUID()
  companyId: string;

  @IsOptional()
  @IsUUID()
  professionalId?: string;

  @IsUUID()
  clientId: string;

  @IsUUID()
  serviceId: string;

  @IsDateString()
  startDatetime: string;

  @IsDateString()
  endDatetime: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  status?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

