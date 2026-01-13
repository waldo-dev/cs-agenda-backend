import { Entity, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Professional } from './professional.entity';
import { Service } from './service.entity';

@Entity('professional_service')
export class ProfessionalService {
  @PrimaryColumn({ name: 'professional_id', type: 'uuid' })
  professionalId: string;

  @PrimaryColumn({ name: 'service_id', type: 'uuid' })
  serviceId: string;

  @ManyToOne(() => Professional, (professional) => professional.services)
  @JoinColumn({ name: 'professional_id' })
  professional: Professional;

  @ManyToOne(() => Service, (service) => service.professionals)
  @JoinColumn({ name: 'service_id' })
  service: Service;
}

