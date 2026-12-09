import morgan from 'morgan';
import { morganStream } from '../config/logger';

const morganFormat =
  process.env.NODE_ENV === 'production'
    ? ':remote-addr :method :url :status :res[content-length] - :response-time ms'
    : ':method :url :status :res[content-length] - :response-time ms';

export const requestLogger = morgan(morganFormat, {
  stream: morganStream,
  skip: () => process.env.NODE_ENV === 'test'
});
