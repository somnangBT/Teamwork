import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();
const authController = new AuthController();

// Public routes
router.post('/register', (req, res) => authController.register(req, res));
router.post('/login', (req, res) => authController.login(req, res));
router.post('/telegram-login', (req, res) => authController.telegramLogin(req, res));
router.post('/telegram/session', (req, res) => authController.createTelegramSession(req, res));
router.get('/telegram/session/:sessionId', (req, res) => authController.checkTelegramSession(req, res));

// Protected routes
router.get('/me', authenticateToken, (req, res) => authController.getMe(req, res));

// Stateless JWT logout acknowledgement
router.post('/logout', (_req, res) => {
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});
router.delete('/logout', (_req, res) => {
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

export default router;
