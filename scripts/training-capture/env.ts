import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const file = resolve(process.cwd(), '.env.training');
if (existsSync(file)) process.loadEnvFile(file);

const required = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} in .env.training (see scripts/training-capture/README.md)`);
  return value;
};

export const DEMO_PASSWORD = required('DEMO_PASSWORD');
export const API_URL = `http://localhost:${process.env.TRAINING_API_PORT ?? '8100'}`;
export const WEB_URL = `http://localhost:${process.env.TRAINING_WEB_PORT ?? '4100'}`;

export const DEMO_USERNAMES = {
  admin: 'demo.admin',
  reception: 'demo.reception',
  nurse: 'demo.nurse',
  doctor: 'demo.doctor',
  lab: 'demo.lab',
  pharmacist: 'demo.pharmacist',
  accountant: 'demo.accountant',
} as const;

export type DemoKey = keyof typeof DEMO_USERNAMES;
