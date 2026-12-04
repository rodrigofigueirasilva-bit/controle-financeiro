import { pool } from './db';
import { normalizarCodigo, sha256 } from './cripto';

const MAX_FALHAS = 5;

// Verifica o código de cadastro sem consumi-lo. Bloqueia após 5 falhas em 1 hora.
export async function codigoValido(codigo: string): Promise<'ok' | 'invalido' | 'bloqueado'> {
  const { rows: f } = await pool.query(
    `SELECT count(*)::int AS n FROM tentativas_cadastro WHERE sucesso = false AND em > now() - interval '1 hour'`,
  );
  if (f[0].n >= MAX_FALHAS) return 'bloqueado';
  const { rows } = await pool.query(
    `SELECT 1 FROM codigos_cadastro WHERE codigo_hash = $1 AND usado_em IS NULL AND expira_em > now()`,
    [sha256(normalizarCodigo(codigo))],
  );
  const ok = rows.length > 0;
  await pool.query(`INSERT INTO tentativas_cadastro (sucesso) VALUES ($1)`, [ok]);
  return ok ? 'ok' : 'invalido';
}

export async function consumirCodigo(codigo: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    `UPDATE codigos_cadastro SET usado_em = now()
      WHERE codigo_hash = $1 AND usado_em IS NULL AND expira_em > now()`,
    [sha256(normalizarCodigo(codigo))],
  );
  return rowCount === 1;
}
