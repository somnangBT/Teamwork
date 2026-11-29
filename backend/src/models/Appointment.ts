import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './User';
import { Service } from './Service';
import { Payment } from './Payment';

export enum AppointmentStatus {
  PENDING = 'Pending',
  CONFIRMED = 'Confirmed',
  IN_PROGRESS = 'In Progress',
  DONE = 'Done',
  CANCELLED = 'Cancelled',
}

@Entity('appointments')
export class Appointment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  bookingCode: string;

  @Column()
  customerId: number;

  // Relation: Many Appointments belong to One Customer (User)
  @ManyToOne(() => User, (user) => user.customerAppointments, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customerId' })
  customer: User;

  @Column({ nullable: true })
  specialistId: number;

  // Relation: Many Appointments belong to One Specialist (User)
  @ManyToOne(() => User, (user) => user.specialistAppointments, { eager: true, nullable: true })
  @JoinColumn({ name: 'specialistId' })
  specialist: User;

  @Column()
  serviceId: number;

  // Relation: Many Appointments belong to One Service
  @ManyToOne(() => Service, (service) => service.appointments, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'serviceId' })
  service: Service;

  @Column({ type: 'date' })
  date: string;

  @Column()
  time: string;

  @Column({
    type: 'enum',
    enum: AppointmentStatus,
    default: AppointmentStatus.PENDING,
  })
  status: AppointmentStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalPrice: number;

  // Relation: One Appointment has One Payment (relational One-to-One)
  @OneToOne(() => Payment, (payment) => payment.appointment, { cascade: true })
  payment: Payment;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
