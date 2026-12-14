import { Router } from 'express';
import { UploadController } from '../controllers/UploadController';

const router = Router();
const uploadController = new UploadController();

// POST /api/uploads/image
router.post('/image', (req, res) => uploadController.uploadImage(req, res));

export default router;
