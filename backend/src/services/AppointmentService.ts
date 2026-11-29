import { AppDataSource } from '../config/data-source';
import {
  Appointment,
  AppointmentStatus,
  Payment,
  PaymentMethod,
  PaymentStatus,
  Service,
  User,
} from '../models';

export class AppointmentService {
  private appointmentRepository = AppDataSource.getRepository(Appointment);
  private paymentRepository = AppDataSource.getRepository(Payment);
  private serviceRepository = AppDataSource.getRepository(Service);
  private userRepository = AppDataSource.getRepository(User);

  async getAllAppointments(): Promise<Appointment[]> {
    return await this.appointmentRepository.find({
      relations: ['customer', 'specialist', 'service', 'service.category', 'payment'],
      order: { createdAt: 'DESC' },
    });
  }

  async getAppointmentById(id: number): Promise<Appointment | null> {
    return await this.appointmentRepository.findOne({
      where: { id },
      relations: ['customer', 'specialist', 'service', 'service.category', 'payment'],
    });
  }

  async getCustomerAppointments(customerId: number): Promise<Appointment[]> {
    return await this.appointmentRepository.find({
      where: { customerId },
      relations: ['specialist', 'service', 'service.category', 'payment'],
      order: { date: 'DESC', time: 'ASC' },
    });
  }

  async getSpecialistAppointments(specialistId: number): Promise<Appointment[]> {
    return await this.appointmentRepository.find({
      where: { specialistId },
      relations: ['customer', 'service', 'payment'],
      order: { date: 'ASC', time: 'ASC' },
    });
  }

  async createAppointment(data: {
    customerId: number;
    specialistId?: number;
    serviceId: number;
    date: string;
    time: string;
    notes?: string;
    paymentMethod?: PaymentMethod;
  }): Promise<Appointment> {
    const service = await this.serviceRepository.findOne({
      where: { id: data.serviceId },
    });
    if (!service) {
      throw new Error(`Service with ID ${data.serviceId} not found`);
    }

    const customer = await this.userRepository.findOne({
      where: { id: data.customerId },
    });
    if (!customer) {
      throw new Error(`Customer with ID ${data.customerId} not found`);
    }

    let specialist: User | null = null;
    if (data.specialistId) {
      specialist = await this.userRepository.findOne({
        where: { id: data.specialistId },
      });
    }

    const bookingCode = 'BK-' + Math.floor(100000 + Math.random() * 900000);

    // Create Appointment
    const appointment = this.appointmentRepository.create({
      bookingCode,
      customerId: data.customerId,
      customer,
      specialistId: data.specialistId,
      specialist: specialist || undefined,
      serviceId: data.serviceId,
      service,
      date: data.date,
      time: data.time,
      notes: data.notes,
      totalPrice: service.price,
      status: AppointmentStatus.PENDING,
    });

    const savedAppointment = await this.appointmentRepository.save(appointment);

    // Create Relational Payment record
    const payment = this.paymentRepository.create({
      appointmentId: savedAppointment.id,
      amount: service.price,
      paymentMethod: data.paymentMethod || PaymentMethod.CASH,
      paymentStatus: PaymentStatus.PENDING,
      transactionRef: 'TX-' + Date.now(),
    });

    await this.paymentRepository.save(payment);
    savedAppointment.payment = payment;

    return savedAppointment;
  }

  async updateStatus(id: number, status: AppointmentStatus): Promise<Appointment | null> {
    const appointment = await this.appointmentRepository.findOne({
      where: { id },
      relations: ['payment'],
    });
    if (!appointment) {
      throw new Error(`Appointment with ID ${id} not found`);
    }

    appointment.status = status;

    if (status === AppointmentStatus.DONE && appointment.payment) {
      appointment.payment.paymentStatus = PaymentStatus.PAID;
      appointment.payment.paidAt = new Date();
      await this.paymentRepository.save(appointment.payment);
    }

    return await this.appointmentRepository.save(appointment);
  }

  async updatePaymentStatus(
    appointmentId: number,
    paymentStatus: PaymentStatus
  ): Promise<Payment | null> {
    const payment = await this.paymentRepository.findOne({
      where: { appointmentId },
    });
    if (!payment) {
      throw new Error(`Payment record for appointment ${appointmentId} not found`);
    }

    payment.paymentStatus = paymentStatus;
    if (paymentStatus === PaymentStatus.PAID) {
      payment.paidAt = new Date();
    }

    return await this.paymentRepository.save(payment);
  }

  async cancelAppointment(id: number): Promise<Appointment | null> {
    return await this.updateStatus(id, AppointmentStatus.CANCELLED);
  }
}
