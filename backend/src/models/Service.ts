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
import { Category } from './Category';
import { User } from './User';
import { Appointment } from './Appointment';
import { Review } from './Review';

@Entity('services')
export class Service {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ default: '60 mins' })
  duration: string;

  @Column({ nullable: true })
  icon: string;

  @Column({ nullable: true })
  badge: string;

  @Column({ type: 'longtext', nullable: true })
  image: string;

  @Column({ default: 'Active' })
  status: string;

  @Column()
  categoryId: number;

  // Relation: Many Services belong to One Category
  @ManyToOne(() => Category, (category) => category.services, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  // Relation: Many Services can be provided by Many Specialists (Users)
  @ManyToMany(() => User, (user) => user.specialistServices)
  specialists: User[];

  // Relation: One Service has Many Appointments
  @OneToMany(() => Appointment, (appointment) => appointment.service)
  appointments: Appointment[];

  // Relation: One Service has Many Reviews
  @OneToMany(() => Review, (review) => review.service)
  reviews: Review[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
