import { Router } from 'express';
import { PaymentController } from '../controllers/PaymentController';

const router = Router();

// ABA PayWay endpoints
router.post('/aba/create', PaymentController.createAbaPurchase);
router.post('/aba/check', PaymentController.checkAbaTransaction);
router.post('/aba/callback', PaymentController.handleAbaCallback);

export default router;
