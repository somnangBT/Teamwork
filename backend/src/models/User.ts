import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  ManyToMany,
  JoinTable,
  JoinColumn,
} from 'typeorm';
import { Role } from './Role';
import { Appointment } from './Appointment';
import { Service } from './Service';
import { Review } from './Review';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ select: false, nullable: true })
  password?: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ type: 'longtext', nullable: true })
  avatar: string;

  @Column({ nullable: true, unique: true })
  telegramId: string;

  @Column({ nullable: true })
  telegramUsername: string;

  @Column({ nullable: true })
  specialistRole: string; // e.g. "Balayage & Color Specialist"

  @Column({ default: true })
  isActive: boolean;

  @Column()
  roleId: number;

  // Relation: Many Users belong to One Role
  @ManyToOne(() => Role, (role) => role.users, { eager: true })
  @JoinColumn({ name: 'roleId' })
  role: Role;

  // Relation: One Customer has Many Appointments
  @OneToMany(() => Appointment, (appointment) => appointment.customer)
  customerAppointments: Appointment[];

  // Relation: One Specialist has Many Appointments
  @OneToMany(() => Appointment, (appointment) => appointment.specialist)
  specialistAppointments: Appointment[];

  // Relation: Many Specialists provide Many Services
  @ManyToMany(() => Service, (service) => service.specialists)
  @JoinTable({
    name: 'specialist_services',
    joinColumn: { name: 'specialistId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'serviceId', referencedColumnName: 'id' },
  })
  specialistServices: Service[];

  // Relation: One Customer writes Many Reviews
  @OneToMany(() => Review, (review) => review.customer)
  reviews: Review[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
