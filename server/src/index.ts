import http from 'http';
import app from './app';
import { connectDB, disconnectDB } from './config/db';
import { initSocketServer } from './socket/socketServer';
import { getJwtSecret } from './utils/jwt';
import { logger } from './utils/logger';

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

let isShuttingDown = false;

const registerShutdownHandlers = (
  server: http.Server,
  io: ReturnType<typeof initSocketServer>
): void => {
  const shutdown = async (signal: string, exitCode = 0) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    console.log(`Received ${signal}. Starting graceful shutdown...`);

    const forceExitTimer = setTimeout(() => {
      console.error('Graceful shutdown timed out; forcing exit.');
      process.exit(1);
    }, 10000);
    forceExitTimer.unref();

    try {
      await new Promise<void>((resolve) => {
        io.close(() => resolve());
      });

      await new Promise<void>((resolve, reject) => {
        if (!server.listening) {
          resolve();
          return;
        }
        server.close((err) => (err ? reject(err) : resolve()));
      });

      await disconnectDB();
      clearTimeout(forceExitTimer);
      console.log('Graceful shutdown complete.');
      process.exit(exitCode);
    } catch (err) {
      clearTimeout(forceExitTimer);
      console.error('Error during graceful shutdown:', err);
      process.exit(1);
    }
  };

  process.on('SIGINT', () => void shutdown('SIGINT', 0));
  process.on('SIGTERM', () => void shutdown('SIGTERM', 0));
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Promise Rejection:', reason);
    void shutdown('unhandledRejection', 1);
  });
  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    void shutdown('uncaughtException', 1);
  });
};

const startServer = async () => {
  getJwtSecret();
  await connectDB();

  const server = http.createServer(app);
  const io = initSocketServer(server, CLIENT_URL);
  registerShutdownHandlers(server, io);

  server.listen(PORT, () => {
    logger.info('server_started', { port: PORT });
    logger.info('socket_server_ready');
  });
};

startServer().catch((err) => {
  logger.error('fatal_startup_error', { message: err.message });
  process.exitCode = 1;
});
