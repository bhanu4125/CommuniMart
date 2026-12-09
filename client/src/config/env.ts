import { z } from 'zod';

const clientEnvSchema = z.object({
  VITE_API_URL: z.string().url().default('http://localhost:5000/api'),
  VITE_SOCKET_URL: z.string().url().default('http://localhost:5000')
});

const parsed = clientEnvSchema.safeParse({
  VITE_API_URL: import.meta.env.VITE_API_URL || undefined,
  VITE_SOCKET_URL: import.meta.env.VITE_SOCKET_URL || undefined
});

if (!parsed.success) {
  console.error('Invalid client environment variables:', parsed.error.flatten().fieldErrors);
}

export const clientEnv = parsed.success
  ? parsed.data
  : {
      VITE_API_URL: 'http://localhost:5000/api',
      VITE_SOCKET_URL: 'http://localhost:5000'
    };
