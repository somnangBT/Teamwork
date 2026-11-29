import 'reflect-metadata';
import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import {
  Role,
  User,
  Category,
  Service,
  Appointment,
  Payment,
  Review,
} from '../models';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'salon_db',
  synchronize: true, // Auto create/update schema in dev
  logging: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : false,
  entities: [Role, User, Category, Service, Appointment, Payment, Review],
  migrations: [],
  subscribers: [],
});
