import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { User } from './User';

export enum RoleType {
  ADMIN = 'ADMIN',
  SPECIALIST = 'SPECIALIST',
  CUSTOMER = 'CUSTOMER',
}

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: RoleType,
    unique: true,
    default: RoleType.CUSTOMER,
  })
  name: RoleType;

  @Column({ nullable: true })
  description: string;

  // Relation: One Role has Many Users
  @OneToMany(() => User, (user) => user.role)
  users: User[];
}
