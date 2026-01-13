import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Not } from 'typeorm';
import { Professional } from '../entities/professional.entity';
import { ProfessionalSchedule } from '../entities/professional-schedule.entity';
import { Service } from '../entities/service.entity';
import { Appointment } from '../entities/appointment.entity';
import { ScheduleBlock } from '../entities/schedule-block.entity';

export interface AvailabilitySlot {
  start: Date;
  end: Date;
  professionalId?: string;
  professionalName?: string;
}

export interface AvailabilityParams {
  companyId: string;
  serviceId: string;
  date: string; // YYYY-MM-DD
  professionalId?: string;
}

@Injectable()
export class AvailabilityService {
  constructor(
    @InjectRepository(Professional)
    private readonly professionalRepository: Repository<Professional>,
    @InjectRepository(ProfessionalSchedule)
    private readonly scheduleRepository: Repository<ProfessionalSchedule>,
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,
    @InjectRepository(ScheduleBlock)
    private readonly blockRepository: Repository<ScheduleBlock>,
  ) {}

  async getAvailableSlots(params: AvailabilityParams): Promise<AvailabilitySlot[]> {
    const { companyId, serviceId, date, professionalId } = params;

    // Validar y obtener servicio
    const service = await this.serviceRepository.findOne({
      where: { id: serviceId, companyId },
    });
    if (!service) {
      throw new NotFoundException(`Service with ID ${serviceId} not found in company`);
    }

    if (!service.isActive) {
      throw new BadRequestException('Service is not active');
    }

    const serviceDuration = service.durationMinutes;

    // Obtener profesionales
    let professionals: Professional[];
    if (professionalId) {
      const professional = await this.professionalRepository.findOne({
        where: { id: professionalId, companyId },
        relations: ['services'],
      });
      if (!professional) {
        throw new NotFoundException(`Professional with ID ${professionalId} not found`);
      }
      if (!professional.isActive) {
        throw new BadRequestException('Professional is not active');
      }
      // Verificar que el profesional ofrece el servicio
      const offersService = professional.services?.some((s) => s.id === serviceId);
      if (!offersService) {
        throw new BadRequestException('Professional does not offer this service');
      }
      professionals = [professional];
    } else {
      // Obtener todos los profesionales activos que ofrecen el servicio
      professionals = await this.professionalRepository
        .createQueryBuilder('professional')
        .innerJoin('professional.services', 'service', 'service.id = :serviceId', {
          serviceId,
        })
        .where('professional.companyId = :companyId', { companyId })
        .andWhere('professional.isActive = :isActive', { isActive: true })
        .getMany();
    }

    if (professionals.length === 0) {
      return [];
    }

    // Parsear fecha
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const dayOfWeek = targetDate.getDay(); // 0 = Domingo, 6 = Sábado

    // Obtener horarios de trabajo para el día
    const schedules = await this.scheduleRepository.find({
      where: {
        professionalId: professionalId
          ? professionalId
          : undefined,
        dayOfWeek,
      },
    });

    if (schedules.length === 0) {
      return [];
    }

    // Obtener citas existentes para el día
    const existingAppointments = await this.appointmentRepository.find({
      where: {
        companyId,
        professionalId: professionalId ? professionalId : undefined,
        startDatetime: Between(targetDate, nextDay),
        status: Not('cancelled'),
      },
    });

    // Obtener bloques de horario
    const blocks = await this.blockRepository.find({
      where: {
        companyId,
        professionalId: professionalId ? professionalId : undefined,
        startDatetime: Between(targetDate, nextDay),
      },
    });

    const slots: AvailabilitySlot[] = [];
    const now = new Date();

    // Generar slots para cada profesional
    for (const professional of professionals) {
      const professionalSchedules = schedules.filter(
        (s) => s.professionalId === professional.id,
      );

      for (const schedule of professionalSchedules) {
        const [startHour, startMinute] = schedule.startTime.split(':').map(Number);
        const [endHour, endMinute] = schedule.endTime.split(':').map(Number);

        const scheduleStart = new Date(targetDate);
        scheduleStart.setHours(startHour, startMinute, 0, 0);

        const scheduleEnd = new Date(targetDate);
        scheduleEnd.setHours(endHour, endMinute, 0, 0);

        // Generar slots cada X minutos (usando duración del servicio)
        let currentSlotStart = new Date(scheduleStart);

        while (currentSlotStart < scheduleEnd) {
          const currentSlotEnd = new Date(
            currentSlotStart.getTime() + serviceDuration * 60000,
          );

          // Verificar que el slot no exceda el horario de trabajo
          if (currentSlotEnd > scheduleEnd) {
            break;
          }

          // No devolver horas pasadas
          if (currentSlotStart < now) {
            currentSlotStart = new Date(
              currentSlotStart.getTime() + serviceDuration * 60000,
            );
            continue;
          }

          // Verificar solapamiento con citas existentes
          const hasOverlap = existingAppointments.some((apt) => {
            return (
              (currentSlotStart < apt.endDatetime &&
                currentSlotEnd > apt.startDatetime) ||
              (currentSlotStart >= apt.startDatetime &&
                currentSlotStart < apt.endDatetime)
            );
          });

          // Verificar solapamiento con bloques
          const hasBlock = blocks.some((block) => {
            if (block.professionalId && block.professionalId !== professional.id) {
              return false;
            }
            return (
              (currentSlotStart < block.endDatetime &&
                currentSlotEnd > block.startDatetime) ||
              (currentSlotStart >= block.startDatetime &&
                currentSlotStart < block.endDatetime)
            );
          });

          if (!hasOverlap && !hasBlock) {
            slots.push({
              start: new Date(currentSlotStart),
              end: new Date(currentSlotEnd),
              professionalId: professional.id,
              professionalName: professional.name,
            });
          }

          // Avanzar al siguiente slot (puedes ajustar el intervalo)
          currentSlotStart = new Date(
            currentSlotStart.getTime() + serviceDuration * 60000,
          );
        }
      }
    }

    // Ordenar slots por hora
    return slots.sort((a, b) => a.start.getTime() - b.start.getTime());
  }
}

