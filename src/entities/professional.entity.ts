import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  JoinTable,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Company } from './company.entity';
import { Service } from './service.entity';
import { ProfessionalService } from './professional-service.entity';
import { ProfessionalSchedule } from './professional-schedule.entity';
import { Appointment } from './appointment.entity';

@Entity('professional')
export class Professional {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: false })
  companyId: string;

  @Column({ type: 'varchar', length: 100, nullable: false })
  name: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  email: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Company, (company) => company.professionals)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToMany(() => Service, (service) => service.professionals)
  @JoinTable({
    name: 'professional_service',
    joinColumn: { name: 'professional_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'service_id', referencedColumnName: 'id' },
  })
  services: Service[];

  @OneToMany(
    () => ProfessionalSchedule,
    (professionalSchedule) => professionalSchedule.professional,
  )
  schedules: ProfessionalSchedule[];

  @OneToMany(() => Appointment, (appointment) => appointment.professional)
  appointments: Appointment[];
}

