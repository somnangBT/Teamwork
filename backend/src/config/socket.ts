import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { corsOriginHandler } from './cors';

let io: SocketIOServer | null = null;

export const initSocket = (httpServer: HttpServer): SocketIOServer => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: corsOriginHandler,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket.IO client connected: ${socket.id}`);

    socket.on('join_user', (userId: number | string) => {
      socket.join(`user_${userId}`);
    });

    socket.on('join_admin', () => {
      socket.join('admin_room');
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket.IO client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = (): SocketIOServer => {
  if (!io) {
    throw new Error('Socket.io is not initialized yet');
  }
  return io;
};
