import { spawn, ChildProcess } from 'node:child_process';
import { afterAll, beforeAll, expect, it } from 'vitest';

const PORT = 5987;
const url = (path: string) => `http://127.0.0.1:${PORT}${path}`;
let server: ChildProcess;

beforeAll(async () => {
  const env = { ...process.env, NODE_ENV: 'development', PORT: String(PORT), SUPABASE_URL: '', VITE_SUPABASE_URL: '', SUPABASE_SERVICE_ROLE_KEY: '' };
  server = spawn(process.execPath, ['server/index.mjs'], { env, stdio: 'ignore' });
  for (let i = 0; i < 100; i++) {
    if (await fetch(url('/api/health')).then(() => true, () => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error('The server did not start');
}, 15_000);

afterAll(() => {
  server.kill();
});

it('never pretends to save when no database is configured', async () => {
  const response = await fetch(url('/api/speakers/register'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  expect(response.status).toBe(503);
});

it('allows only listed websites to call it from a browser', async () => {
  const from = (origin: string) => fetch(url('/api/health'), { headers: { Origin: origin } });
  expect((await from('https://ctrldatagrow.in')).headers.get('access-control-allow-origin')).toBe('https://ctrldatagrow.in');
  expect((await from('https://other.example')).headers.get('access-control-allow-origin')).toBeNull();
});
