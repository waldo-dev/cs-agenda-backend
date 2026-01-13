import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { Appointment } from '../entities/appointment.entity';
import { Professional } from '../entities/professional.entity';

export interface DailyAgendaParams {
  companyId: string;
  date: string; // YYYY-MM-DD
  professionalId?: string;
  status?: string;
}

@Injectable()
export class AgendaService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,
    @InjectRepository(Professional)
    private readonly professionalRepository: Repository<Professional>,
  ) {}

  async getDailyAgendaByProfessional(params: DailyAgendaParams) {
    const { companyId, date, professionalId, status } = params;

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const where: any = {
      companyId,
      professionalId,
      startDatetime: Between(targetDate, nextDay),
    };

    if (status) {
      where.status = status;
    }

    const appointments = await this.appointmentRepository.find({
      where,
      relations: ['professional', 'client', 'service'],
      order: { startDatetime: 'ASC' },
    });

    return appointments;
  }

  async getDailyAgendaByCompany(params: DailyAgendaParams) {
    const { companyId, date, status } = params;

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const where: any = {
      companyId,
      startDatetime: Between(targetDate, nextDay),
    };

    if (status) {
      where.status = status;
    }

    const appointments = await this.appointmentRepository.find({
      where,
      relations: ['professional', 'client', 'service'],
      order: { startDatetime: 'ASC' },
    });

    // Ordenar manualmente por profesional y luego por hora
    appointments.sort((a, b) => {
      const profA = a.professional?.name || '';
      const profB = b.professional?.name || '';
      if (profA !== profB) {
        return profA.localeCompare(profB);
      }
      return a.startDatetime.getTime() - b.startDatetime.getTime();
    });

    // Agrupar por profesional
    const groupedByProfessional = appointments.reduce((acc, apt) => {
      const profName = apt.professional?.name || 'Sin profesional';
      if (!acc[profName]) {
        acc[profName] = [];
      }
      acc[profName].push(apt);
      return acc;
    }, {} as Record<string, typeof appointments>);

    return {
      date: date,
      totalAppointments: appointments.length,
      byProfessional: groupedByProfessional,
      all: appointments,
    };
  }
}

