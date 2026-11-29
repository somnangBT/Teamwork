import { Router } from 'express';
import { AppointmentController } from '../controllers/AppointmentController';
import { authenticateToken, requireRoles } from '../middlewares/auth.middleware';

const router = Router();
const appointmentController = new AppointmentController();

// Protected: Get logged-in user's appointments (Customer or Specialist)
router.get('/my-appointments', authenticateToken, (req, res) =>
  appointmentController.getMyAppointments(req, res)
);

// Protected: Create an appointment booking
router.post('/', authenticateToken, (req, res) =>
  appointmentController.create(req, res)
);

// Protected: Cancel appointment
router.patch('/:id/cancel', authenticateToken, (req, res) =>
  appointmentController.cancel(req, res)
);

// Admin or Specialist: View all appointments
router.get('/', authenticateToken, requireRoles('ADMIN', 'SPECIALIST'), (req, res) =>
  appointmentController.getAll(req, res)
);

// Protected: View appointment details by ID
router.get('/:id', authenticateToken, (req, res) =>
  appointmentController.getById(req, res)
);

// Admin or Specialist: Update appointment status (Pending, Confirmed, In Progress, Done, Cancelled)
router.patch('/:id/status', authenticateToken, requireRoles('ADMIN', 'SPECIALIST'), (req, res) =>
  appointmentController.updateStatus(req, res)
);

// Admin or Specialist: Update payment status (Pending, Paid, Failed, Refunded)
router.patch('/:id/payment-status', authenticateToken, requireRoles('ADMIN', 'SPECIALIST'), (req, res) =>
  appointmentController.updatePaymentStatus(req, res)
);

export default router;
