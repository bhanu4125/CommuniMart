const isTest = process.env.NODE_ENV === 'test';

const formatLog = (level: string, message: string, meta?: Record<string, unknown>) =>
  JSON.stringify({
    timestamp: new Date().toISOString(),
    service: 'communimart-api',
    level,
    message,
    ...(meta || {})
  });

export const logger = {
  info: (message: string, meta?: Record<string, unknown>) => {
    if (!isTest) console.info(formatLog('info', message, meta));
  },
  warn: (message: string, meta?: Record<string, unknown>) => {
    if (!isTest) console.warn(formatLog('warn', message, meta));
  },
  error: (message: string, meta?: Record<string, unknown>) => {
    if (!isTest) console.error(formatLog('error', message, meta));
  },
  debug: (message: string, meta?: Record<string, unknown>) => {
    if (!isTest && process.env.NODE_ENV !== 'production') {
      console.debug(formatLog('debug', message, meta));
    }
  },
  http: (message: string) => {
    if (!isTest) console.info(formatLog('http', message));
  }
};

export const morganStream = {
  write: (message: string) => {
    logger.http(message.trim());
  }
};
