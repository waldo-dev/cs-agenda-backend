import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Professional } from '../entities/professional.entity';
import { CreateProfessionalDto } from './dto/create-professional.dto';
import { UpdateProfessionalDto } from './dto/update-professional.dto';

@Injectable()
export class ProfessionalsService {
  constructor(
    @InjectRepository(Professional)
    private readonly professionalRepository: Repository<Professional>,
  ) {}

  async create(createProfessionalDto: CreateProfessionalDto): Promise<Professional> {
    const professional = this.professionalRepository.create(createProfessionalDto);
    return await this.professionalRepository.save(professional);
  }

  async findAll(): Promise<Professional[]> {
    return await this.professionalRepository.find({
      relations: ['company'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Professional> {
    const professional = await this.professionalRepository.findOne({
      where: { id },
      relations: ['company', 'services', 'schedules'],
    });
    if (!professional) {
      throw new NotFoundException(`Professional with ID ${id} not found`);
    }
    return professional;
  }

  async update(id: string, updateProfessionalDto: UpdateProfessionalDto): Promise<Professional> {
    const professional = await this.findOne(id);
    Object.assign(professional, updateProfessionalDto);
    return await this.professionalRepository.save(professional);
  }

  async remove(id: string): Promise<void> {
    const professional = await this.findOne(id);
    await this.professionalRepository.remove(professional);
  }
}

