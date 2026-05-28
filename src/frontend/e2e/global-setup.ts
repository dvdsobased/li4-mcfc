import { execSync } from 'node:child_process';
import * as net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(__dirname, '../../backend');

async function waitForPort(port: number, host = '127.0.0.1', timeoutMs = 90_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      await new Promise<void>((resolve, reject) => {
        const socket = net.createConnection({ port, host }, () => {
          socket.end();
          resolve();
        });
        socket.on('error', reject);
      });
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw new Error(`Porta ${port} indisponível após ${timeoutMs}ms`);
}

export default async function globalSetup() {
  try {
    execSync('npx prisma migrate deploy', {
      cwd: backendDir,
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: 'test' },
    });
    execSync('npx prisma db seed', {
      cwd: backendDir,
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: 'test' },
    });
  } catch {
    // BD pode já estar migrada/seeded
  }

  await waitForPort(3000);
}
