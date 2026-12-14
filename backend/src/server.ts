import 'reflect-metadata';
import http from 'http';
import dotenv from 'dotenv';
import app from './app';
import { AppDataSource } from './config/data-source';
import { seedDatabase } from './config/seeder';
import { initSocket } from './config/socket';
import { TelegramBotService } from './services/TelegramBotService';

dotenv.config();

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    console.log('⏳ Connecting to MySQL database via TypeORM...');
    await AppDataSource.initialize();
    console.log('✅ MySQL Database connected successfully with TypeORM!');

    // Run Initial Seeder for Demo Data and Roles
    await seedDatabase();

    // Create HTTP Server & Initialize Socket.IO
    const httpServer = http.createServer(app);
    initSocket(httpServer);

    httpServer.listen(PORT, () => {
      console.log(`🚀 Salon Backend running at: http://localhost:${PORT}`);
      console.log(`📡 API Health Endpoint: http://localhost:${PORT}/api/health`);
      console.log(`🔌 Socket.IO Server active on port ${PORT}`);
      TelegramBotService.startPolling();
    });
  } catch (error) {
    console.error('❌ Database connection or server initialization failed:', error);
    process.exit(1);
  }
};

startServer();
