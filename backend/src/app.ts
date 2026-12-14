import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import routes from './routes';
import { errorHandler } from './middlewares/error.middleware';
import { corsOriginHandler } from './config/cors';
import { UPLOADS_ROOT } from './controllers/UploadController';

const app: Application = express();

// Trust reverse proxy headers (Cloudflare Tunnel / Vite proxy)
app.set('trust proxy', 1);

// Middlewares
app.use(
  cors({
    origin: corsOriginHandler,
    credentials: true,
  })
);
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Serve uploaded images statically
app.use('/uploads', express.static(UPLOADS_ROOT));

// Root welcome route
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Welcome to Salon Management System API',
    version: '1.0.0',
    documentation: '/api/health',
  });
});

// Main API Router
app.use('/api', routes);

// 404 Not Found Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Centralized Error Handler Middleware
app.use(errorHandler);

export default app;
