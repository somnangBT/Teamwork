import { Request, Response } from 'express';
import { AbaPaywayService } from '../services/AbaPaywayService';

export class PaymentController {
  /**
   * POST /api/payments/aba/create
   * Create an ABA PayWay purchase transaction and get KHQR + Deeplink
   */
  public static async createAbaPurchase(req: Request, res: Response): Promise<void> {
    try {
      const {
        amount,
        currency = 'USD',
        tranId,
        firstname,
        lastname,
        email,
        phone,
        items,
        shipping,
        paymentOption,
      } = req.body;

      if (!amount || Number(amount) <= 0) {
        res.status(400).json({
          status: 'ERROR',
          message: 'Valid amount is required to create ABA PayWay purchase transaction.',
        });
        return;
      }

      const result = await AbaPaywayService.createPurchase({
        amount,
        currency,
        tranId,
        firstname,
        lastname,
        email,
        phone,
        items,
        shipping,
        paymentOption,
      });

      if (!result.success) {
        res.status(400).json({
          status: 'ERROR',
          message: result.message || 'ABA PayWay payment initialization failed.',
          details: result,
        });
        return;
      }

      res.status(200).json({
        status: 'OK',
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'ERROR',
        message: error.message || 'Internal server error while initiating ABA PayWay transaction',
      });
    }
  }

  /**
   * POST /api/payments/aba/check
   * Check real-time payment status of an ABA PayWay transaction
   */
  public static async checkAbaTransaction(req: Request, res: Response): Promise<void> {
    try {
      const tranId = req.body.tranId || req.query.tranId as string;

      if (!tranId) {
        res.status(400).json({
          status: 'ERROR',
          message: 'tranId is required to check payment status.',
        });
        return;
      }

      const result = await AbaPaywayService.checkTransaction(tranId);

      res.status(200).json({
        status: 'OK',
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'ERROR',
        message: error.message || 'Internal server error while checking ABA PayWay transaction',
      });
    }
  }

  /**
   * POST /api/payments/aba/callback
   * Webhook callback endpoint for ABA PayWay postback notifications
   */
  public static async handleAbaCallback(req: Request, res: Response): Promise<void> {
    try {
      console.log('Received ABA PayWay webhook callback:', req.body);
      // Return 200 OK to acknowledge receipt as required by PayWay
      res.status(200).json({ status: 'OK', message: 'Webhook received' });
    } catch (error: any) {
      console.error('ABA PayWay callback error:', error);
      res.status(500).json({ status: 'ERROR', message: error.message });
    }
  }
}
