// Aplica, em ordem, os arquivos db/*.sql ainda não aplicados.
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'db');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

for (let tentativa = 1; ; tentativa++) {
  try { await client.connect(); break; }
  catch (e) {
    if (tentativa >= 30) throw e;
    await new Promise(r => setTimeout(r, 2000));
  }
}
await client.query(`CREATE TABLE IF NOT EXISTS migracoes (arquivo TEXT PRIMARY KEY, aplicada_em TIMESTAMPTZ NOT NULL DEFAULT now())`);
const feitas = new Set((await client.query('SELECT arquivo FROM migracoes')).rows.map(r => r.arquivo));
for (const arquivo of readdirSync(dir).filter(f => f.endsWith('.sql')).sort()) {
  if (feitas.has(arquivo)) continue;
  await client.query('BEGIN');
  try {
    await client.query(readFileSync(join(dir, arquivo), 'utf8'));
    await client.query('INSERT INTO migracoes (arquivo) VALUES ($1)', [arquivo]);
    await client.query('COMMIT');
    console.log(`migração aplicada: ${arquivo}`);
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  }
}
await client.end();
