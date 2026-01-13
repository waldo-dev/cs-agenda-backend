import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgendaService } from './agenda.service';
import { AgendaController } from './agenda.controller';
import { Appointment } from '../entities/appointment.entity';
import { Professional } from '../entities/professional.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Appointment, Professional])],
  controllers: [AgendaController],
  providers: [AgendaService],
  exports: [AgendaService],
})
export class AgendaModule {}

