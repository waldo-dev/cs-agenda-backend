import { IsUUID, IsString, IsOptional, IsDateString, MaxLength } from 'class-validator';

export class CreateScheduleBlockDto {
  @IsUUID()
  companyId: string;

  @IsOptional()
  @IsUUID()
  professionalId?: string;

  @IsDateString()
  startDatetime: string;

  @IsDateString()
  endDatetime: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  reason?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  type?: string; // 'manual', 'lunch', 'holiday', 'event'
}

