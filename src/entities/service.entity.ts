import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Company } from './company.entity';
import { Professional } from './professional.entity';
import { Appointment } from './appointment.entity';

@Entity('service')
export class Service {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: false })
  companyId: string;

  @Column({ type: 'varchar', length: 100, nullable: false })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'duration_minutes', type: 'int', nullable: false })
  durationMinutes: number;

  @Column({ type: 'int', nullable: false })
  price: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Company, (company) => company.services)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToMany(() => Professional, (professional) => professional.services)
  professionals: Professional[];

  @OneToMany(() => Appointment, (appointment) => appointment.service)
  appointments: Appointment[];
}

