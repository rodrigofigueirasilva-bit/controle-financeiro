// Aviso automático da Pluggy quando um banco é atualizado.
// O endereço leva um código secreto; sem ele o aviso é ignorado.
import { timingSafeEqual } from 'node:crypto';
import { lerConfig } from '@/lib/configuracoes';
import { pool } from '@/lib/db';
import { sincronizar } from '@/lib/sincronizar';

export async function POST(req: Request) {
  const t = new URL(req.url).searchParams.get('t') ?? '';
  const esperado = (await lerConfig('webhook_token')) ?? '';
  const a = Buffer.from(t);
  const b = Buffer.from(esperado);
  if (!esperado || a.length !== b.length || !timingSafeEqual(a, b)) return new Response('ok', { status: 200 });
  const corpo = (await req.json().catch(() => ({}))) as { event?: string; itemId?: string };
  if (corpo.itemId && /^[0-9a-f-]{36}$/i.test(corpo.itemId) && (corpo.event ?? '').startsWith('item/')) {
    const { rowCount } = await pool.query('SELECT 1 FROM itens WHERE id = $1 AND ativo', [corpo.itemId]);
    if (rowCount) void sincronizar(`aviso ${corpo.event}`, corpo.itemId).catch((e) => console.error('[webhook]', e.message));
  }
  return new Response('ok', { status: 200 });
}
