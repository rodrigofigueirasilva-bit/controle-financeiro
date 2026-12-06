// Diagnóstico só de leitura: conexões, contagens, saldos e últimas sincronizações.
// Não altera nada e não expõe chaves.
import { pool } from '@/lib/db';
import { leituraAutorizada } from '@/lib/leitura';
import { existeConfig } from '@/lib/configuracoes';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!leituraAutorizada(req)) return new Response('não autorizado', { status: 401 });
  const q = async (sql: string) => (await pool.query(sql)).rows;
  const corpo = {
    agora: new Date().toISOString(),
    chaves_pluggy: { client_id: await existeConfig('pluggy_client_id'), client_secret: await existeConfig('pluggy_client_secret'), avisos: await existeConfig('webhook_id') },
    aparelhos: (await q(`SELECT count(*)::int AS n FROM credenciais`))[0].n,
    itens: await q(`
      SELECT i.id, i.apelido, i.instituicao, i.status, i.status_execucao, i.atualizado_banco_em, i.consentimento_expira_em,
             i.produtos, i.erro, i.sincronizado_em, i.ativo,
        (SELECT count(*) FROM contas c WHERE c.item_id = i.id AND c.tipo = 'BANK')::int AS contas,
        (SELECT count(*) FROM contas c WHERE c.item_id = i.id AND c.tipo = 'CREDIT')::int AS cartoes,
        (SELECT count(*) FROM transacoes t JOIN contas c ON c.id = t.conta_id WHERE c.item_id = i.id)::int AS transacoes,
        (SELECT min(t.data) FROM transacoes t JOIN contas c ON c.id = t.conta_id WHERE c.item_id = i.id) AS transacoes_desde,
        (SELECT count(*) FROM aplicacoes a WHERE a.item_id = i.id)::int AS aplicacoes,
        (SELECT sum(a.saldo) FROM aplicacoes a WHERE a.item_id = i.id) AS soma_aplicacoes,
        (SELECT count(*) FROM emprestimos e WHERE e.item_id = i.id)::int AS emprestimos
      FROM itens i ORDER BY i.ativo DESC, i.criado_em`),
    contas: await q(`SELECT c.item_id, c.tipo, c.subtipo, c.nome, c.numero, c.saldo, c.limite, c.limite_disponivel, c.vencimento_fatura, c.atualizada_em FROM contas c ORDER BY c.tipo, c.nome`),
    aplicacoes: await q(`SELECT item_id, nome, tipo, subtipo, codigo, saldo, vencimento, indexador, taxa, status FROM aplicacoes ORDER BY saldo DESC NULLS LAST`),
    emprestimos: await q(`SELECT item_id, nome, contrato, saldo_devedor FROM emprestimos`),
    sincronizacoes: await q(`SELECT origem, inicio, fim, ok, erro, resumo FROM sincronizacoes ORDER BY id DESC LIMIT 5`),
  };
  return Response.json(corpo, { headers: { 'cache-control': 'no-store' } });
}
