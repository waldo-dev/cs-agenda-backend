import { Controller, Get, Query } from '@nestjs/common';
import { AgendaService } from './agenda.service';
import { IsUUID, IsString, IsOptional, IsDateString } from 'class-validator';

class GetDailyAgendaDto {
  @IsUUID()
  companyId: string;

  @IsDateString()
  date: string;

  @IsOptional()
  @IsUUID()
  professionalId?: string;

  @IsOptional()
  @IsString()
  status?: string;
}

@Controller('agenda')
export class AgendaController {
  constructor(private readonly agendaService: AgendaService) {}

  @Get('daily/professional')
  async getDailyByProfessional(@Query() query: GetDailyAgendaDto) {
    return this.agendaService.getDailyAgendaByProfessional({
      companyId: query.companyId,
      date: query.date,
      professionalId: query.professionalId,
      status: query.status,
    });
  }

  @Get('daily/company')
  async getDailyByCompany(@Query() query: GetDailyAgendaDto) {
    return this.agendaService.getDailyAgendaByCompany({
      companyId: query.companyId,
      date: query.date,
      status: query.status,
    });
  }
}

