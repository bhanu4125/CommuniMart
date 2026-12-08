import http from 'http';
import app from './app';
import { connectDB } from './config/db';
import { initSocketServer } from './socket/socketServer';
import { getJwtSecret } from './utils/jwt';
import { logger } from './utils/logger';

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const startServer = async () => {
  getJwtSecret();
  await connectDB();

  const server = http.createServer(app);
  initSocketServer(server, CLIENT_URL);

  server.listen(PORT, () => {
    logger.info('server_started', { port: PORT });
    logger.info('socket_server_ready');
  });
};

startServer().catch((err) => {
  logger.error('fatal_startup_error', { message: err.message });
  process.exitCode = 1;
});
