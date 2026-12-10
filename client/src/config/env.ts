function validateUrl(value: unknown, fallback: string): string {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  try {
    new URL(value);
    return value;
  } catch {
    console.error('Invalid client environment URL:', value);
    return fallback;
  }
}

export const clientEnv = {
  VITE_API_URL: validateUrl(import.meta.env.VITE_API_URL, 'http://localhost:5000/api'),
  VITE_SOCKET_URL: validateUrl(import.meta.env.VITE_SOCKET_URL, 'http://localhost:5000')
};
