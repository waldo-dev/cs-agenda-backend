import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProfessionalSchedulesService } from './professional-schedules.service';
import { ProfessionalSchedulesController } from './professional-schedules.controller';
import { ProfessionalSchedule } from '../entities/professional-schedule.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProfessionalSchedule])],
  controllers: [ProfessionalSchedulesController],
  providers: [ProfessionalSchedulesService],
  exports: [ProfessionalSchedulesService],
})
export class ProfessionalSchedulesModule {}

