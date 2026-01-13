import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { AvailabilityService } from './availability.service';
import { IsUUID, IsString, IsOptional, IsDateString } from 'class-validator';

class GetAvailabilityDto {
  @IsUUID()
  companyId: string;

  @IsUUID()
  serviceId: string;

  @IsDateString()
  date: string;

  @IsOptional()
  @IsUUID()
  professionalId?: string;
}

@Controller('availability')
export class AvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Get()
  async getAvailableSlots(@Query() query: GetAvailabilityDto) {
    if (!query.companyId || !query.serviceId || !query.date) {
      throw new BadRequestException(
        'companyId, serviceId, and date are required',
      );
    }
    return this.availabilityService.getAvailableSlots({
      companyId: query.companyId,
      serviceId: query.serviceId,
      date: query.date,
      professionalId: query.professionalId,
    });
  }
}

