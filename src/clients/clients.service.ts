import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client } from '../entities/client.entity';
import { Appointment } from '../entities/appointment.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,
  ) {}

  async create(createClientDto: CreateClientDto): Promise<Client> {
    const client = this.clientRepository.create(createClientDto);
    return await this.clientRepository.save(client);
  }

  async findOrCreate(createClientDto: CreateClientDto): Promise<Client> {
    // Buscar cliente existente por teléfono o email en la misma company
    const existingClient = await this.clientRepository.findOne({
      where: [
        {
          companyId: createClientDto.companyId,
          phone: createClientDto.phone,
        },
        {
          companyId: createClientDto.companyId,
          email: createClientDto.email,
        },
      ],
    });

    if (existingClient) {
      // Actualizar datos si hay cambios
      if (createClientDto.name && createClientDto.name !== existingClient.name) {
        existingClient.name = createClientDto.name;
      }
      if (createClientDto.phone && createClientDto.phone !== existingClient.phone) {
        existingClient.phone = createClientDto.phone;
      }
      if (createClientDto.email && createClientDto.email !== existingClient.email) {
        existingClient.email = createClientDto.email;
      }
      return await this.clientRepository.save(existingClient);
    }

    // Crear nuevo cliente
    return await this.create(createClientDto);
  }

  async getClientHistory(clientId: string) {
    const client = await this.findOne(clientId);

    const appointments = await this.appointmentRepository.find({
      where: { clientId },
      relations: ['professional', 'service', 'company'],
      order: { startDatetime: 'DESC' },
    });

    // Estadísticas
    const totalAppointments = appointments.length;
    const completedAppointments = appointments.filter(
      (apt) => apt.status === 'completed',
    ).length;
    const noShowAppointments = appointments.filter(
      (apt) => apt.status === 'no_show',
    ).length;

    // Servicios únicos usados
    const uniqueServices = [
      ...new Set(appointments.map((apt) => apt.service?.name).filter(Boolean)),
    ];

    // Profesionales atendidos
    const uniqueProfessionals = [
      ...new Set(
        appointments
          .map((apt) => apt.professional?.name)
          .filter(Boolean),
      ),
    ];

    return {
      client,
      appointments,
      statistics: {
        totalAppointments,
        completedAppointments,
        noShowAppointments,
        uniqueServices,
        uniqueProfessionals,
      },
    };
  }

  async findAll(): Promise<Client[]> {
    return await this.clientRepository.find({
      relations: ['company'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Client> {
    const client = await this.clientRepository.findOne({
      where: { id },
      relations: ['company', 'appointments'],
    });
    if (!client) {
      throw new NotFoundException(`Client with ID ${id} not found`);
    }
    return client;
  }

  async update(id: string, updateClientDto: UpdateClientDto): Promise<Client> {
    const client = await this.findOne(id);
    Object.assign(client, updateClientDto);
    return await this.clientRepository.save(client);
  }

  async remove(id: string): Promise<void> {
    const client = await this.findOne(id);
    await this.clientRepository.remove(client);
  }
}

