import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Professional } from './professional.entity';

@Entity('professional_schedule')
export class ProfessionalSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'professional_id', type: 'uuid', nullable: false })
  professionalId: string;

  @Column({ name: 'day_of_week', type: 'int', nullable: false })
  dayOfWeek: number;

  @Column({ name: 'start_time', type: 'time', nullable: false })
  startTime: string;

  @Column({ name: 'end_time', type: 'time', nullable: false })
  endTime: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(
    () => Professional,
    (professional) => professional.schedules,
  )
  @JoinColumn({ name: 'professional_id' })
  professional: Professional;
}

