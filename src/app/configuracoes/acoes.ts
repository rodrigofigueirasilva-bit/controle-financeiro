'use server';
import { redirect } from 'next/navigation';
import { exigirSessao } from '@/lib/sessao';
import { pool } from '@/lib/db';
import { existeConfig, gravarConfig, lerConfig } from '@/lib/configuracoes';
import { gerarApiKey, esquecerApiKey, pluggyPost } from '@/lib/pluggy';
import { sincronizar } from '@/lib/sincronizar';
import { aleatorio } from '@/lib/cripto';
import { config } from '@/lib/config';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const volta = (p: Record<string, string>): never => redirect('/configuracoes?' + new URLSearchParams(p).toString());

export async function salvarChaves(form: FormData) {
  await exigirSessao();
  const clientId = String(form.get('clientId') ?? '').trim();
  const novoSecret = String(form.get('clientSecret') ?? '').trim();
  const erro = (msg: string) => volta({ erro: msg, id: clientId });
  if (!UUID.test(clientId)) erro('O Client ID tem o formato de um código com hífens, por exemplo 30e22c00-…');
  const secret = novoSecret || (await lerConfig('pluggy_client_secret')) || '';
  if (!secret) erro('Cole o Client Secret para salvar pela primeira vez');
  try {
    await gerarApiKey(clientId, secret);
  } catch (e) {
    erro((e as Error).message);
  }
  await gravarConfig('pluggy_client_id', clientId);
  await gravarConfig('pluggy_client_secret', secret, true);
  esquecerApiKey();
  volta({ ok: 'Chaves conferidas com a Pluggy e guardadas cifradas no servidor' });
}

export async function salvarConexoes(form: FormData) {
  await exigirSessao();
  const linhas = String(form.get('itens') ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
  const ids: { id: string; apelido: string | null }[] = [];
  for (const l of linhas) {
    const m = l.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    if (!m) volta({ erro: `Linha sem código de conexão válido: ${l.slice(0, 60)}` });
    const apelido = l.replace(m![0], '').replace(/^[\s,;:-]+|[\s,;:-]+$/g, '') || null;
    ids.push({ id: m![0].toLowerCase(), apelido });
  }
  for (const { id, apelido } of ids) {
    await pool.query(
      `INSERT INTO itens (id, apelido) VALUES ($1, $2) ON CONFLICT (id) DO UPDATE SET apelido = COALESCE($2, itens.apelido), ativo = true`,
      [id, apelido],
    );
  }
  await pool.query(`UPDATE itens SET ativo = false WHERE NOT (id = ANY($1::text[]))`, [ids.map((i) => i.id)]);
  volta({ ok: `${ids.length} conexões salvas` });
}

export async function sincronizarAgora() {
  await exigirSessao();
  if (!(await existeConfig('pluggy_client_secret'))) volta({ erro: 'Cadastre primeiro as chaves da Pluggy' });
  let r: Awaited<ReturnType<typeof sincronizar>>;
  try {
    r = await sincronizar('manual');
  } catch (e) {
    volta({ erro: `Falha ao sincronizar: ${(e as Error).message}` });
  }
  if (!r!.ok && 'motivo' in r!) volta({ erro: String(r!.motivo) });
  volta(r!.ok ? { ok: 'Dados atualizados' } : { erro: 'Algumas conexões falharam, veja o diagnóstico abaixo' });
}

export async function ligarAvisos() {
  await exigirSessao();
  if (!config.origin.startsWith('https://')) volta({ erro: 'Avisos automáticos só funcionam no endereço com https' });
  let token = await lerConfig('webhook_token');
  if (!token) {
    token = aleatorio();
    await gravarConfig('webhook_token', token, true);
  }
  try {
    const w = await pluggyPost<{ id?: string }>('/webhooks', { event: 'all', url: `${config.origin}/api/pluggy/webhook?t=${token}` });
    if (w.id) await gravarConfig('webhook_id', w.id);
  } catch (e) {
    volta({ erro: `A Pluggy recusou o aviso automático: ${(e as Error).message}` });
  }
  volta({ ok: 'Avisos automáticos ligados' });
}
