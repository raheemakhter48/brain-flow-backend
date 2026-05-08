import ky, { HTTPError } from 'ky';

const getToken = () => localStorage.getItem('bf_admin_token');

// In production: VITE_API_URL=https://your-space.hf.space
// In dev: Vite proxy strips /api prefix and forwards to localhost:4000
const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

export const api = ky.create({
  prefixUrl: API_BASE,
  timeout: 15_000,
  retry: 0,
  hooks: {
    beforeRequest: [
      (req) => {
        const t = getToken();
        if (t) req.headers.set('Authorization', `Bearer ${t}`);
      },
    ],
  },
});

export const apiErr = async (err: unknown): Promise<string> => {
  if (err instanceof HTTPError) {
    try {
      const b = (await err.response.json()) as { error?: { message: string } };
      return b.error?.message ?? err.message;
    } catch { return err.message; }
  }
  return String(err);
};
