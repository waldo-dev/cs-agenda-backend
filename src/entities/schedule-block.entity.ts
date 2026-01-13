import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Company } from './company.entity';
import { Professional } from './professional.entity';

@Entity('schedule_block')
export class ScheduleBlock {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: false })
  companyId: string;

  @Column({ name: 'professional_id', type: 'uuid', nullable: true })
  professionalId: string;

  @Column({ name: 'start_datetime', type: 'timestamp', nullable: false })
  startDatetime: Date;

  @Column({ name: 'end_datetime', type: 'timestamp', nullable: false })
  endDatetime: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  reason: string;

  @Column({ type: 'varchar', length: 50, default: 'manual' })
  type: string; // 'manual', 'lunch', 'holiday', 'event'

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToOne(() => Professional, { nullable: true })
  @JoinColumn({ name: 'professional_id' })
  professional: Professional;
}

