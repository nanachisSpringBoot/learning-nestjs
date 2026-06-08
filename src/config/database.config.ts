import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '3036', 10),
  name: process.env.DB_NAME ?? '',
  user: process.env.DB_USER ?? '',
  pass: process.env.DB_PASS ?? '',
  sync: process.env.DB_SYNC === 'true',
}));
