import { IsUUID, IsInt, Min, Max, IsString } from 'class-validator';

export class CreateProfessionalScheduleDto {
  @IsUUID()
  professionalId: string;

  @IsInt()
  @Min(0)
  @Max(6)
  dayOfWeek: number;

  @IsString()
  startTime: string;

  @IsString()
  endTime: string;
}

