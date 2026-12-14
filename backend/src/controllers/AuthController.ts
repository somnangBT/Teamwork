import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { TelegramBotService } from '../services/TelegramBotService';
import { AuthRequest } from '../middlewares/auth.middleware';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { name, email, password, phone, roleName, specialistRole } = req.body;
      if (!name || !email || !password) {
        res.status(400).json({
          success: false,
          message: 'Name, email, and password are required',
        });
        return;
      }

      const result = await authService.register({
        name,
        email,
        password,
        phone,
        roleName,
        specialistRole,
      });

      res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: result,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Registration failed',
      });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res.status(400).json({
          success: false,
          message: 'Email and password are required',
        });
        return;
      }

      const result = await authService.login(email, password);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result,
      });
    } catch (error: any) {
      res.status(401).json({
        success: false,
        message: error.message || 'Login failed',
      });
    }
  }

  async telegramLogin(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.body;
      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Telegram user ID is required',
        });
        return;
      }

      const result = await authService.loginWithTelegram(req.body);

      res.status(200).json({
        success: true,
        message: 'Telegram login successful',
        data: result,
      });
    } catch (error: any) {
      res.status(401).json({
        success: false,
        message: error.message || 'Telegram authentication failed',
      });
    }
  }

  async createTelegramSession(_req: Request, res: Response): Promise<void> {
    try {
      const session = TelegramBotService.createLoginSession();
      res.status(200).json({
        success: true,
        data: session,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create Telegram login session',
      });
    }
  }

  async checkTelegramSession(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      if (!sessionId) {
        res.status(400).json({ success: false, message: 'sessionId is required' });
        return;
      }

      const result = TelegramBotService.getLoginSession(sessionId);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to check Telegram login session',
      });
    }
  }

  async getMe(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user?.userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const user = await authService.getProfile(req.user.userId);
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch user profile',
      });
    }
  }
}
