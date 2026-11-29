import { Router } from 'express';
import { ServiceController } from '../controllers/ServiceController';
import { authenticateToken, requireRoles } from '../middlewares/auth.middleware';

const router = Router();
const serviceController = new ServiceController();

// Public: View services catalog
router.get('/', (req, res) => serviceController.getAll(req, res));
router.get('/:id', (req, res) => serviceController.getById(req, res));

// Admin only: Create, update, delete services
router.post('/', authenticateToken, requireRoles('ADMIN'), (req, res) =>
  serviceController.create(req, res)
);
router.put('/:id', authenticateToken, requireRoles('ADMIN'), (req, res) =>
  serviceController.update(req, res)
);
router.delete('/:id', authenticateToken, requireRoles('ADMIN'), (req, res) =>
  serviceController.delete(req, res)
);

export default router;
