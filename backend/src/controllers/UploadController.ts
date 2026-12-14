import { Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

const ALLOWED_MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const ALLOWED_FOLDERS = new Set(['avatars', 'services', 'products', 'general']);
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export const UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');

export class UploadController {
  async uploadImage(req: Request, res: Response): Promise<void> {
    try {
      const { image, folder = 'general' } = req.body || {};

      if (typeof image !== 'string' || !image.trim()) {
        res.status(400).json({
          success: false,
          message: 'Image data URL is required',
        });
        return;
      }

      const match = image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (!match) {
        res.status(400).json({
          success: false,
          message: 'Invalid image format. Expected a base64 data URL.',
        });
        return;
      }

      const mimeType = match[1].toLowerCase();
      const base64Data = match[2];
      const ext = ALLOWED_MIME_EXTENSIONS[mimeType];

      if (!ext) {
        res.status(400).json({
          success: false,
          message: `Unsupported image type: ${mimeType}`,
        });
        return;
      }

      const buffer = Buffer.from(base64Data, 'base64');
      if (buffer.length === 0) {
        res.status(400).json({
          success: false,
          message: 'Uploaded image is empty',
        });
        return;
      }

      if (buffer.length > MAX_FILE_BYTES) {
        res.status(413).json({
          success: false,
          message: 'Image exceeds maximum allowed size of 5 MB',
        });
        return;
      }

      const safeFolder = ALLOWED_FOLDERS.has(String(folder)) ? String(folder) : 'general';
      const targetDir = path.join(UPLOADS_ROOT, safeFolder);
      await fs.mkdir(targetDir, { recursive: true });

      const uniqueId = crypto.randomBytes(6).toString('hex');
      const filename = `${Date.now()}-${uniqueId}.${ext}`;
      const filePath = path.join(targetDir, filename);

      await fs.writeFile(filePath, buffer);

      const url = `/uploads/${safeFolder}/${filename}`;

      res.status(201).json({
        success: true,
        message: 'Image uploaded successfully',
        data: {
          url,
          filename,
          folder: safeFolder,
          size: buffer.length,
          mimeType,
        },
      });
    } catch (error: any) {
      console.error('Image upload error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to upload image',
      });
    }
  }
}
