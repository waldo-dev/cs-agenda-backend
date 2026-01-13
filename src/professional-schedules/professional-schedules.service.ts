import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProfessionalSchedule } from '../entities/professional-schedule.entity';
import { CreateProfessionalScheduleDto } from './dto/create-professional-schedule.dto';
import { UpdateProfessionalScheduleDto } from './dto/update-professional-schedule.dto';

@Injectable()
export class ProfessionalSchedulesService {
  constructor(
    @InjectRepository(ProfessionalSchedule)
    private readonly scheduleRepository: Repository<ProfessionalSchedule>,
  ) {}

  async create(createScheduleDto: CreateProfessionalScheduleDto): Promise<ProfessionalSchedule> {
    const schedule = this.scheduleRepository.create(createScheduleDto);
    return await this.scheduleRepository.save(schedule);
  }

  async findAll(): Promise<ProfessionalSchedule[]> {
    return await this.scheduleRepository.find({
      relations: ['professional'],
      order: { dayOfWeek: 'ASC', startTime: 'ASC' },
    });
  }

  async findOne(id: string): Promise<ProfessionalSchedule> {
    const schedule = await this.scheduleRepository.findOne({
      where: { id },
      relations: ['professional'],
    });
    if (!schedule) {
      throw new NotFoundException(`ProfessionalSchedule with ID ${id} not found`);
    }
    return schedule;
  }

  async update(id: string, updateScheduleDto: UpdateProfessionalScheduleDto): Promise<ProfessionalSchedule> {
    const schedule = await this.findOne(id);
    Object.assign(schedule, updateScheduleDto);
    return await this.scheduleRepository.save(schedule);
  }

  async remove(id: string): Promise<void> {
    const schedule = await this.findOne(id);
    await this.scheduleRepository.remove(schedule);
  }
}

