import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ScheduleBlock } from '../entities/schedule-block.entity';
import { CreateScheduleBlockDto } from './dto/create-schedule-block.dto';

@Injectable()
export class ScheduleBlocksService {
  constructor(
    @InjectRepository(ScheduleBlock)
    private readonly blockRepository: Repository<ScheduleBlock>,
  ) {}

  async create(createBlockDto: CreateScheduleBlockDto): Promise<ScheduleBlock> {
    const startDate = new Date(createBlockDto.startDatetime);
    const endDate = new Date(createBlockDto.endDatetime);

    if (startDate >= endDate) {
      throw new BadRequestException('Start time must be before end time');
    }

    const block = this.blockRepository.create({
      ...createBlockDto,
      startDatetime: startDate,
      endDatetime: endDate,
      type: createBlockDto.type || 'manual',
    });

    return await this.blockRepository.save(block);
  }

  async findAll(companyId: string, professionalId?: string): Promise<ScheduleBlock[]> {
    const where: any = { companyId };
    if (professionalId) {
      where.professionalId = professionalId;
    }

    return await this.blockRepository.find({
      where,
      relations: ['company', 'professional'],
      order: { startDatetime: 'ASC' },
    });
  }

  async findOne(id: string): Promise<ScheduleBlock> {
    const block = await this.blockRepository.findOne({
      where: { id },
      relations: ['company', 'professional'],
    });
    if (!block) {
      throw new NotFoundException(`ScheduleBlock with ID ${id} not found`);
    }
    return block;
  }

  async remove(id: string): Promise<void> {
    const block = await this.findOne(id);
    await this.blockRepository.remove(block);
  }
}

