import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AvailabilityService } from './availability.service';
import { AvailabilityController } from './availability.controller';
import { Professional } from '../entities/professional.entity';
import { ProfessionalSchedule } from '../entities/professional-schedule.entity';
import { Service } from '../entities/service.entity';
import { Appointment } from '../entities/appointment.entity';
import { ScheduleBlock } from '../entities/schedule-block.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Professional,
      ProfessionalSchedule,
      Service,
      Appointment,
      ScheduleBlock,
    ]),
  ],
  controllers: [AvailabilityController],
  providers: [AvailabilityService],
  exports: [AvailabilityService],
})
export class AvailabilityModule {}

