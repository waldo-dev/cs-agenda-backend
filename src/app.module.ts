import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import {
  Company,
  Professional,
  Service,
  ProfessionalService,
  ProfessionalSchedule,
  Client,
  Appointment,
  Payment,
  ScheduleBlock,
} from './entities';
import { CompaniesModule } from './companies/companies.module';
import { ProfessionalsModule } from './professionals/professionals.module';
import { ServicesModule } from './services/services.module';
import { ProfessionalSchedulesModule } from './professional-schedules/professional-schedules.module';
import { ClientsModule } from './clients/clients.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { PaymentsModule } from './payments/payments.module';
import { AvailabilityModule } from './availability/availability.module';
import { AgendaModule } from './agenda/agenda.module';
import { ScheduleBlocksModule } from './schedule-blocks/schedule-blocks.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_DATABASE || 'cs_agenda',
      entities: [
        Company,
        Professional,
        Service,
        ProfessionalService,
        ProfessionalSchedule,
        Client,
        Appointment,
        Payment,
        ScheduleBlock,
      ],
      synchronize: process.env.NODE_ENV !== 'production', // Solo en desarrollo
      logging: process.env.NODE_ENV === 'development',
    }),
    CompaniesModule,
    ProfessionalsModule,
    ServicesModule,
    ProfessionalSchedulesModule,
    ClientsModule,
    AppointmentsModule,
    PaymentsModule,
    AvailabilityModule,
    AgendaModule,
    ScheduleBlocksModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
