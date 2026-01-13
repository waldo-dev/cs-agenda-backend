import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Put,
} from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { IsDateString, IsUUID, IsOptional, IsEnum } from 'class-validator';

class RescheduleAppointmentDto {
  @IsDateString()
  newStartDatetime: string;

  @IsDateString()
  newEndDatetime: string;

  @IsOptional()
  @IsUUID()
  professionalId?: string;
}

class CancelAppointmentDto {
  @IsEnum(['client', 'admin', 'professional'])
  cancelledBy: 'client' | 'admin' | 'professional';
}

class MarkAttendanceDto {
  @IsEnum(['completed', 'no_show'])
  attendanceStatus: 'completed' | 'no_show';
}

@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createAppointmentDto: CreateAppointmentDto) {
    return this.appointmentsService.create(createAppointmentDto);
  }

  @Get()
  findAll() {
    return this.appointmentsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.appointmentsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAppointmentDto: UpdateAppointmentDto) {
    return this.appointmentsService.update(id, updateAppointmentDto);
  }

  @Put(':id/reschedule')
  reschedule(
    @Param('id') id: string,
    @Body() rescheduleDto: RescheduleAppointmentDto,
  ) {
    return this.appointmentsService.reschedule(
      id,
      rescheduleDto.newStartDatetime,
      rescheduleDto.newEndDatetime,
      rescheduleDto.professionalId,
    );
  }

  @Put(':id/cancel')
  cancel(@Param('id') id: string, @Body() cancelDto: CancelAppointmentDto) {
    return this.appointmentsService.cancel(id, cancelDto.cancelledBy);
  }

  @Put(':id/confirm')
  confirm(@Param('id') id: string) {
    return this.appointmentsService.confirm(id);
  }

  @Put(':id/attendance')
  markAttendance(@Param('id') id: string, @Body() attendanceDto: MarkAttendanceDto) {
    return this.appointmentsService.markAttendance(id, attendanceDto.attendanceStatus);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.appointmentsService.remove(id);
  }
}

