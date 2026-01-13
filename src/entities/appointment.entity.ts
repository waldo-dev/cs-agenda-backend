import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Company } from './company.entity';
import { Professional } from './professional.entity';
import { Client } from './client.entity';
import { Service } from './service.entity';
import { Payment } from './payment.entity';

@Entity('appointment')
export class Appointment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: false })
  companyId: string;

  @Column({ name: 'professional_id', type: 'uuid', nullable: true })
  professionalId: string;

  @Column({ name: 'client_id', type: 'uuid', nullable: false })
  clientId: string;

  @Column({ name: 'service_id', type: 'uuid', nullable: false })
  serviceId: string;

  @Column({ name: 'start_datetime', type: 'timestamp', nullable: false })
  startDatetime: Date;

  @Column({ name: 'end_datetime', type: 'timestamp', nullable: false })
  endDatetime: Date;

  @Column({ type: 'varchar', length: 20, default: 'scheduled' })
  status: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Company, (company) => company.appointments)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToOne(() => Professional, (professional) => professional.appointments)
  @JoinColumn({ name: 'professional_id' })
  professional: Professional;

  @ManyToOne(() => Client, (client) => client.appointments)
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @ManyToOne(() => Service, (service) => service.appointments)
  @JoinColumn({ name: 'service_id' })
  service: Service;

  @OneToMany(() => Payment, (payment) => payment.appointment)
  payments: Payment[];
}

