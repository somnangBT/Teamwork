import { Router } from 'express';
import { CategoryController } from '../controllers/CategoryController';
import { authenticateToken, requireRoles } from '../middlewares/auth.middleware';

const router = Router();
const categoryController = new CategoryController();

// Public: View categories
router.get('/', (req, res) => categoryController.getAll(req, res));
router.get('/:id', (req, res) => categoryController.getById(req, res));

// Admin only: Manage categories
router.post('/', authenticateToken, requireRoles('ADMIN'), (req, res) =>
  categoryController.create(req, res)
);
router.put('/:id', authenticateToken, requireRoles('ADMIN'), (req, res) =>
  categoryController.update(req, res)
);
router.delete('/:id', authenticateToken, requireRoles('ADMIN'), (req, res) =>
  categoryController.delete(req, res)
);

export default router;
