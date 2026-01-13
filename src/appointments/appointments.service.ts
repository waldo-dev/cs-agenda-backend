import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Not } from 'typeorm';
import { Appointment } from '../entities/appointment.entity';
import { Professional } from '../entities/professional.entity';
import { Service } from '../entities/service.entity';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { AvailabilityService } from '../availability/availability.service';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,
    @InjectRepository(Professional)
    private readonly professionalRepository: Repository<Professional>,
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
    private readonly availabilityService: AvailabilityService,
  ) {}

  async create(createAppointmentDto: CreateAppointmentDto): Promise<Appointment> {
    const {
      companyId,
      professionalId,
      serviceId,
      clientId,
      startDatetime,
      endDatetime,
    } = createAppointmentDto;

    // Validar servicio
    const service = await this.serviceRepository.findOne({
      where: { id: serviceId, companyId },
    });
    if (!service) {
      throw new NotFoundException(
        `Service with ID ${serviceId} not found in company`,
      );
    }
    if (!service.isActive) {
      throw new BadRequestException('Service is not active');
    }

    // Validar profesional si se proporciona
    if (professionalId) {
      const professional = await this.professionalRepository.findOne({
        where: { id: professionalId, companyId },
        relations: ['services'],
      });
      if (!professional) {
        throw new NotFoundException(
          `Professional with ID ${professionalId} not found in company`,
        );
      }
      if (!professional.isActive) {
        throw new BadRequestException('Professional is not active');
      }

      // Verificar que el profesional ofrece el servicio
      const offersService = professional.services?.some((s) => s.id === serviceId);
      if (!offersService) {
        throw new BadRequestException(
          'Professional does not offer this service',
        );
      }
    }

    // Validar fechas
    const startDate = new Date(startDatetime);
    const endDate = new Date(endDatetime);

    if (startDate >= endDate) {
      throw new BadRequestException('Start time must be before end time');
    }

    // Validar duración según servicio
    const durationMinutes =
      (endDate.getTime() - startDate.getTime()) / 60000;
    if (Math.abs(durationMinutes - service.durationMinutes) > 5) {
      // Tolerancia de 5 minutos
      throw new BadRequestException(
        `Duration must be approximately ${service.durationMinutes} minutes`,
      );
    }

    // Verificar disponibilidad
    await this.validateAvailability({
      companyId,
      serviceId,
      professionalId,
      startDate,
      endDate,
      excludeAppointmentId: undefined,
    });

    // Crear cita
    const appointment = this.appointmentRepository.create({
      ...createAppointmentDto,
      startDatetime: startDate,
      endDatetime: endDate,
      status: 'scheduled',
    });

    return await this.appointmentRepository.save(appointment);
  }

  async findAll(): Promise<Appointment[]> {
    return await this.appointmentRepository.find({
      relations: ['company', 'professional', 'client', 'service'],
      order: { startDatetime: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findOne({
      where: { id },
      relations: ['company', 'professional', 'client', 'service', 'payments'],
    });
    if (!appointment) {
      throw new NotFoundException(`Appointment with ID ${id} not found`);
    }
    return appointment;
  }

  async update(id: string, updateAppointmentDto: UpdateAppointmentDto): Promise<Appointment> {
    const appointment = await this.findOne(id);

    // Si se actualiza fecha/hora, validar disponibilidad
    if (updateAppointmentDto.startDatetime || updateAppointmentDto.endDatetime) {
      const startDate = updateAppointmentDto.startDatetime
        ? new Date(updateAppointmentDto.startDatetime)
        : appointment.startDatetime;
      const endDate = updateAppointmentDto.endDatetime
        ? new Date(updateAppointmentDto.endDatetime)
        : appointment.endDatetime;

      if (startDate >= endDate) {
        throw new BadRequestException('Start time must be before end time');
      }

      const professionalId =
        updateAppointmentDto.professionalId || appointment.professionalId;

      await this.validateAvailability({
        companyId: appointment.companyId,
        serviceId: updateAppointmentDto.serviceId || appointment.serviceId,
        professionalId,
        startDate,
        endDate,
        excludeAppointmentId: id,
      });
    }

    const updateData: any = { ...updateAppointmentDto };
    if (updateAppointmentDto.startDatetime) {
      updateData.startDatetime = new Date(updateAppointmentDto.startDatetime);
    }
    if (updateAppointmentDto.endDatetime) {
      updateData.endDatetime = new Date(updateAppointmentDto.endDatetime);
    }

    Object.assign(appointment, updateData);
    return await this.appointmentRepository.save(appointment);
  }

  async reschedule(
    id: string,
    newStartDatetime: string,
    newEndDatetime: string,
    professionalId?: string,
  ): Promise<Appointment> {
    const appointment = await this.findOne(id);

    if (appointment.status === 'cancelled') {
      throw new BadRequestException('Cannot reschedule a cancelled appointment');
    }

    const startDate = new Date(newStartDatetime);
    const endDate = new Date(newEndDatetime);

    const targetProfessionalId = professionalId || appointment.professionalId;
    const targetServiceId = appointment.serviceId;

    await this.validateAvailability({
      companyId: appointment.companyId,
      serviceId: targetServiceId,
      professionalId: targetProfessionalId,
      startDate,
      endDate,
      excludeAppointmentId: id,
    });

    appointment.startDatetime = startDate;
    appointment.endDatetime = endDate;
    if (professionalId) {
      appointment.professionalId = professionalId;
    }

    return await this.appointmentRepository.save(appointment);
  }

  async cancel(id: string, cancelledBy: 'client' | 'admin' | 'professional'): Promise<Appointment> {
    const appointment = await this.findOne(id);

    if (appointment.status === 'cancelled') {
      throw new BadRequestException('Appointment is already cancelled');
    }

    appointment.status = 'cancelled';
    // Podrías agregar un campo cancelledBy si lo necesitas

    return await this.appointmentRepository.save(appointment);
  }

  async confirm(id: string): Promise<Appointment> {
    const appointment = await this.findOne(id);

    if (appointment.status === 'cancelled') {
      throw new BadRequestException('Cannot confirm a cancelled appointment');
    }

    appointment.status = 'confirmed';
    return await this.appointmentRepository.save(appointment);
  }

  async markAttendance(
    id: string,
    attendanceStatus: 'completed' | 'no_show',
  ): Promise<Appointment> {
    const appointment = await this.findOne(id);

    if (appointment.status === 'cancelled') {
      throw new BadRequestException('Cannot mark attendance for cancelled appointment');
    }

    appointment.status = attendanceStatus;
    return await this.appointmentRepository.save(appointment);
  }

  async remove(id: string): Promise<void> {
    const appointment = await this.findOne(id);
    await this.appointmentRepository.remove(appointment);
  }

  private async validateAvailability(params: {
    companyId: string;
    serviceId: string;
    professionalId?: string;
    startDate: Date;
    endDate: Date;
    excludeAppointmentId?: string;
  }): Promise<void> {
    const { companyId, professionalId, startDate, endDate, excludeAppointmentId } =
      params;

    // Verificar solapamiento con otras citas
    const overlappingAppointments = await this.appointmentRepository.find({
      where: {
        companyId,
        professionalId: professionalId ? professionalId : undefined,
        status: Not('cancelled'),
      },
    });

    const hasOverlap = overlappingAppointments.some((apt) => {
      if (excludeAppointmentId && apt.id === excludeAppointmentId) {
        return false;
      }
      return (
        (startDate < apt.endDatetime && endDate > apt.startDatetime) ||
        (startDate >= apt.startDatetime && startDate < apt.endDatetime)
      );
    });

    if (hasOverlap) {
      throw new ConflictException(
        'Time slot is not available. There is an overlapping appointment.',
      );
    }
  }
}
