type LogFields = Record<string, unknown>;

const write = (level: 'info' | 'error', event: string, fields: LogFields = {}): void => {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...fields
  };
  const output = JSON.stringify(entry);
  if (level === 'error') {
    console.error(output);
  } else {
    console.log(output);
  }
};

export const logger = {
  info: (event: string, fields?: LogFields) => write('info', event, fields),
  error: (event: string, fields?: LogFields) => write('error', event, fields)
};
