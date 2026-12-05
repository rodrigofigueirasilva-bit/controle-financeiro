import { pool } from './db';
import { cifrar, decifrar } from './segredo';

export async function lerConfig(chave: string): Promise<string | null> {
  const { rows } = await pool.query('SELECT valor, secreto FROM configuracoes WHERE chave = $1', [chave]);
  if (!rows[0]) return null;
  return rows[0].secreto ? decifrar(rows[0].valor) : rows[0].valor;
}

export async function gravarConfig(chave: string, valor: string, secreto = false) {
  await pool.query(
    `INSERT INTO configuracoes (chave, valor, secreto) VALUES ($1, $2, $3)
     ON CONFLICT (chave) DO UPDATE SET valor = EXCLUDED.valor, secreto = EXCLUDED.secreto, atualizada_em = now()`,
    [chave, secreto ? cifrar(valor) : valor, secreto],
  );
}

export async function existeConfig(chave: string): Promise<boolean> {
  const { rowCount } = await pool.query('SELECT 1 FROM configuracoes WHERE chave = $1', [chave]);
  return (rowCount ?? 0) > 0;
}
