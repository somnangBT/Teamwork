import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { authenticateToken, requireRoles } from '../middlewares/auth.middleware';

const router = Router();
const userController = new UserController();

// Public: Get all specialists for booking
router.get('/specialists', (req, res) => userController.getSpecialists(req, res));

// Protected: Current user profile update
router.put('/profile', authenticateToken, (req, res) => userController.updateProfile(req, res));

// Admin only: List all users and delete
router.get('/', authenticateToken, requireRoles('ADMIN'), (req, res) =>
  userController.getAllUsers(req, res)
);
router.get('/:id', authenticateToken, (req, res) => userController.getUserById(req, res));
router.delete('/:id', authenticateToken, requireRoles('ADMIN'), (req, res) =>
  userController.deleteUser(req, res)
);

export default router;
