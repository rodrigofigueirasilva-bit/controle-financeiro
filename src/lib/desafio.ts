import { cookies } from 'next/headers';
import { pool } from './db';
import { aleatorio } from './cripto';
import { config, COOKIE_DESAFIO } from './config';

type Tipo = 'cadastro' | 'login';

export async function guardarDesafio(desafio: string, tipo: Tipo) {
  const id = aleatorio(16);
  await pool.query(`DELETE FROM desafios WHERE expira_em < now()`);
  await pool.query(
    `INSERT INTO desafios (id, desafio, tipo, expira_em) VALUES ($1, $2, $3, now() + interval '5 minutes')`,
    [id, desafio, tipo],
  );
  (await cookies()).set(COOKIE_DESAFIO, id, {
    httpOnly: true,
    secure: config.origin.startsWith('https://'),
    sameSite: 'strict',
    path: '/api/auth',
    maxAge: 300,
  });
}

// Lê e apaga o desafio (uso único).
export async function consumirDesafio(tipo: Tipo): Promise<string | null> {
  const id = (await cookies()).get(COOKIE_DESAFIO)?.value;
  if (!id) return null;
  const { rows } = await pool.query(
    `DELETE FROM desafios WHERE id = $1 AND tipo = $2 AND expira_em > now() RETURNING desafio`,
    [id, tipo],
  );
  return rows[0]?.desafio ?? null;
}
