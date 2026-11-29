import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();
const authController = new AuthController();

// Public routes
router.post('/register', (req, res) => authController.register(req, res));
router.post('/login', (req, res) => authController.login(req, res));
router.post('/telegram-login', (req, res) => authController.telegramLogin(req, res));

// Protected routes
router.get('/me', authenticateToken, (req, res) => authController.getMe(req, res));

export default router;
