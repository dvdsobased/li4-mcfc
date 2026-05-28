import { execSync } from 'child_process';
import { config } from 'dotenv';
import { resolve } from 'path';

export default async function globalSetup(): Promise<void> {
  const root = resolve(__dirname, '..');
  config({ path: resolve(root, '.env.test') });
  config({ path: resolve(root, '.env') });

  process.env.NODE_ENV = 'test';
  process.env.MAGIC_LINK_DEV_EXPOSE =
    process.env.MAGIC_LINK_DEV_EXPOSE ?? 'true';
  process.env.JWT_SECRET =
    process.env.JWT_SECRET ?? 'test-jwt-secret-minimo-32-caracteres';
  process.env.DATABASE_URL =
    process.env.DATABASE_URL ??
    'postgresql://mcfc:mcfc_dev@localhost:5432/mcfc';

  execSync('npx prisma migrate deploy', {
    cwd: root,
    stdio: 'inherit',
    env: process.env,
  });
  execSync('npx prisma db seed', {
    cwd: root,
    stdio: 'inherit',
    env: process.env,
  });
}
