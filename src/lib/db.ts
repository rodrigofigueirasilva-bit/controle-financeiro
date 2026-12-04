import { Pool } from 'pg';

const globalPool = globalThis as unknown as { __pool?: Pool };

export const pool: Pool =
  globalPool.__pool ?? new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });

if (process.env.NODE_ENV !== 'production') globalPool.__pool = pool;
