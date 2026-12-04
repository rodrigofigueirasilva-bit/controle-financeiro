import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { pool } from './db';
import { aleatorio, sha256 } from './cripto';
import { config, COOKIE_SESSAO } from './config';

const segura = () => config.origin.startsWith('https://');

export async function criarSessao(credencialId: string) {
  const id = aleatorio();
  const agente = (await headers()).get('user-agent')?.slice(0, 300) ?? null;
  await pool.query(
    `INSERT INTO sessoes (id_hash, credencial, expira_em, agente)
     VALUES ($1, $2, now() + make_interval(days => $3), $4)`,
    [sha256(id), credencialId, config.diasSessao, agente],
  );
  (await cookies()).set(COOKIE_SESSAO, id, {
    httpOnly: true,
    secure: segura(),
    sameSite: 'lax',
    path: '/',
    maxAge: config.diasSessao * 86400,
  });
}

export async function sessaoAtual() {
  const id = (await cookies()).get(COOKIE_SESSAO)?.value;
  if (!id) return null;
  const { rows } = await pool.query(
    `SELECT s.credencial, c.aparelho FROM sessoes s
       LEFT JOIN credenciais c ON c.id = s.credencial
      WHERE s.id_hash = $1 AND s.expira_em > now()`,
    [sha256(id)],
  );
  return rows[0] ?? null;
}

export async function exigirSessao() {
  const sessao = await sessaoAtual();
  if (!sessao) redirect('/login');
  return sessao;
}

export async function encerrarSessao() {
  const loja = await cookies();
  const id = loja.get(COOKIE_SESSAO)?.value;
  if (id) await pool.query('DELETE FROM sessoes WHERE id_hash = $1', [sha256(id)]);
  loja.delete(COOKIE_SESSAO);
}
