import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ScheduleBlocksService } from './schedule-blocks.service';
import { CreateScheduleBlockDto } from './dto/create-schedule-block.dto';
import { IsUUID, IsOptional } from 'class-validator';

@Controller('schedule-blocks')
export class ScheduleBlocksController {
  constructor(private readonly blocksService: ScheduleBlocksService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createBlockDto: CreateScheduleBlockDto) {
    return this.blocksService.create(createBlockDto);
  }

  @Get()
  findAll(
    @Query('companyId') companyId: string,
    @Query('professionalId') professionalId?: string,
  ) {
    return this.blocksService.findAll(companyId, professionalId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.blocksService.findOne(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.blocksService.remove(id);
  }
}

