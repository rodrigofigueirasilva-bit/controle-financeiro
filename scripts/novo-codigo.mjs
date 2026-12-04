// Gera um código de cadastro de aparelho, válido por 30 minutos e de uso único.
// Uso no servidor: docker compose exec app node scripts/novo-codigo.mjs
import { randomInt, createHash } from 'node:crypto';
import pg from 'pg';

const alfabeto = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
let codigo = '';
for (let i = 0; i < 8; i++) codigo += alfabeto[randomInt(alfabeto.length)];
const hash = createHash('sha256').update(codigo).digest('hex');

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(`INSERT INTO codigos_cadastro (codigo_hash, expira_em) VALUES ($1, now() + interval '30 minutes')`, [hash]);
await client.end();
console.log(`CODIGO DE CADASTRO: ${codigo.slice(0, 4)}-${codigo.slice(4)} (vale por 30 minutos, uso único)`);
