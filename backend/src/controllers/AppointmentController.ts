import { Request, Response } from 'express';
import { AppointmentService } from '../services/AppointmentService';
import { AuthRequest } from '../middlewares/auth.middleware';
import { AppointmentStatus, PaymentStatus } from '../models';

const appointmentService = new AppointmentService();

export class AppointmentController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const appointments = await appointmentService.getAllAppointments();
      res.status(200).json({ success: true, data: appointments });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const appointment = await appointmentService.getAppointmentById(id);
      if (!appointment) {
        res.status(404).json({ success: false, message: 'Appointment not found' });
        return;
      }
      res.status(200).json({ success: true, data: appointment });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getMyAppointments(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const role = req.user?.role;
      let appointments;
      if (role === 'SPECIALIST') {
        appointments = await appointmentService.getSpecialistAppointments(userId);
      } else {
        appointments = await appointmentService.getCustomerAppointments(userId);
      }

      res.status(200).json({ success: true, data: appointments });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const customerId = req.user?.userId || req.body.customerId;
      const { specialistId, serviceId, date, time, notes, paymentMethod } = req.body;

      if (!customerId || !serviceId || !date || !time) {
        res.status(400).json({
          success: false,
          message: 'customerId, serviceId, date, and time are required',
        });
        return;
      }

      const appointment = await appointmentService.createAppointment({
        customerId: Number(customerId),
        specialistId: specialistId ? Number(specialistId) : undefined,
        serviceId: Number(serviceId),
        date,
        time,
        notes,
        paymentMethod,
      });

      res.status(201).json({
        success: true,
        message: 'Appointment booked successfully',
        data: appointment,
      });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const { status } = req.body;

      if (!Object.values(AppointmentStatus).includes(status)) {
        res.status(400).json({
          success: false,
          message: `Invalid status. Valid values: ${Object.values(AppointmentStatus).join(', ')}`,
        });
        return;
      }

      const updated = await appointmentService.updateStatus(id, status);
      res.status(200).json({
        success: true,
        message: 'Appointment status updated successfully',
        data: updated,
      });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async updatePaymentStatus(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const { paymentStatus } = req.body;

      if (!Object.values(PaymentStatus).includes(paymentStatus)) {
        res.status(400).json({
          success: false,
          message: `Invalid payment status. Valid values: ${Object.values(PaymentStatus).join(', ')}`,
        });
        return;
      }

      const updated = await appointmentService.updatePaymentStatus(id, paymentStatus);
      res.status(200).json({
        success: true,
        message: 'Payment status updated successfully',
        data: updated,
      });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async cancel(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const cancelled = await appointmentService.cancelAppointment(id);
      res.status(200).json({
        success: true,
        message: 'Appointment cancelled successfully',
        data: cancelled,
      });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
