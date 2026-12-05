import Link from 'next/link';
import { exigirSessao } from '@/lib/sessao';
import { pool } from '@/lib/db';
import { existeConfig, lerConfig } from '@/lib/configuracoes';
import { brl, dataHora, data, statusItem } from '@/lib/formato';
import { salvarChaves, salvarConexoes, sincronizarAgora, ligarAvisos } from './acoes';
import { BotaoEnviar } from './botao';

export const dynamic = 'force-dynamic';

export default async function Configuracoes({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await exigirSessao();
  const sp = await searchParams;
  const clientId = (await lerConfig('pluggy_client_id')) ?? '';
  const temSecret = await existeConfig('pluggy_client_secret');
  const temAviso = await existeConfig('webhook_id');
  const { rows: itens } = await pool.query(`
    SELECT i.*,
      (SELECT count(*) FROM contas c WHERE c.item_id = i.id AND c.tipo = 'BANK')::int AS n_contas,
      (SELECT count(*) FROM contas c WHERE c.item_id = i.id AND c.tipo = 'CREDIT')::int AS n_cartoes,
      (SELECT count(*) FROM transacoes t JOIN contas c ON c.id = t.conta_id WHERE c.item_id = i.id)::int AS n_trans,
      (SELECT min(t.data) FROM transacoes t JOIN contas c ON c.id = t.conta_id WHERE c.item_id = i.id) AS trans_desde,
      (SELECT count(*) FROM aplicacoes a WHERE a.item_id = i.id)::int AS n_apl,
      (SELECT sum(a.saldo) FROM aplicacoes a WHERE a.item_id = i.id) AS soma_apl,
      (SELECT count(*) FROM mov_aplicacoes m JOIN aplicacoes a ON a.id = m.aplicacao_id WHERE a.item_id = i.id)::int AS n_mov,
      (SELECT count(*) FROM emprestimos e WHERE e.item_id = i.id)::int AS n_emp
    FROM itens i ORDER BY i.ativo DESC, i.criado_em`);
  const { rows: sinc } = await pool.query(`SELECT * FROM sincronizacoes ORDER BY id DESC LIMIT 1`);
  const ultima = sinc[0];
  const avisosUltima: Record<string, string[]> = {};
  for (const r of (ultima?.resumo ?? []) as { item: string; avisos?: string[] }[]) avisosUltima[r.item] = r.avisos ?? [];
  const { rows: aparelhos } = await pool.query(
    `SELECT aparelho, to_char(criada_em AT TIME ZONE 'America/Sao_Paulo', 'DD/MM/YYYY') AS desde FROM credenciais ORDER BY criada_em`,
  );
  const ativos = itens.filter((i) => i.ativo);

  return (
    <main>
      <Link href="/" className="voltar">‹ Início</Link>
      <h1>Configurações</h1>
      {sp.ok && <p className="aviso ok">{sp.ok}</p>}
      {sp.erro && <p className="aviso erro">{sp.erro}</p>}

      <section className="cartao">
        <h2>Chaves da Pluggy</h2>
        <p className="suave">Ficam guardadas cifradas no servidor. O Client Secret nunca volta a aparecer na tela.</p>
        <form action={salvarChaves}>
          <label htmlFor="clientId">Client ID</label>
          <input id="clientId" name="clientId" key={sp.id ?? clientId} defaultValue={sp.id ?? clientId} autoComplete="off" spellCheck={false} required />
          <label htmlFor="clientSecret">Client Secret {temSecret && <span className="selo">guardado</span>}</label>
          <input id="clientSecret" name="clientSecret" type="password" autoComplete="new-password" placeholder={temSecret ? 'deixe em branco para manter' : 'cole aqui'} />
          <BotaoEnviar texto="Conferir e salvar" />
        </form>
      </section>

      <section className="cartao">
        <h2>Conexões do Meu Pluggy</h2>
        <p className="suave">Uma por linha, o código da conexão seguido de um nome, por exemplo &quot;8efd48e7-… BTG&quot;.</p>
        <form action={salvarConexoes}>
          <textarea name="itens" rows={6} defaultValue={ativos.map((i) => `${i.id} ${i.apelido ?? i.instituicao ?? ''}`.trim()).join('\n')} spellCheck={false} />
          <BotaoEnviar texto="Salvar conexões" />
        </form>
      </section>

      <section className="cartao">
        <h2>Diagnóstico</h2>
        <p className="suave">
          Última sincronização {ultima ? `${dataHora(ultima.inicio)}, ${ultima.ok ? 'concluída' : ultima.fim ? 'com falhas' : 'em andamento'}` : 'ainda não feita'}.
          {' '}O Meu Pluggy atualiza cada banco uma vez por dia.
        </p>
        {ativos.length === 0 && <p className="suave">Nenhuma conexão cadastrada.</p>}
        {ativos.map((i) => (
          <div key={i.id} className="diag">
            <div className="diag-topo">
              <strong>{i.apelido ?? i.instituicao ?? 'Conexão'}</strong>
              <span className={`selo ${i.erro || (i.status && i.status !== 'UPDATED') ? 'selo-alerta' : ''}`}>{statusItem(i.status)}</span>
            </div>
            <div className="suave pequeno">{i.instituicao ?? ''} · banco atualizado {dataHora(i.atualizado_banco_em)}</div>
            <ul className="lista pequeno">
              <li><span>Contas</span><span>{i.n_contas}</span></li>
              <li><span>Cartões</span><span>{i.n_cartoes}</span></li>
              <li><span>Lançamentos</span><span>{i.n_trans}{i.trans_desde ? ` desde ${data(i.trans_desde)}` : ''}</span></li>
              <li><span>Aplicações</span><span>{i.n_apl}{i.n_apl ? ` · ${brl(i.soma_apl)}` : ''}</span></li>
              <li><span>Movimentações de aplicações</span><span>{i.n_mov}</span></li>
              <li><span>Empréstimos e financiamentos</span><span>{i.n_emp}</span></li>
            </ul>
            {i.erro && <p className="erro pequeno">{i.erro}</p>}
            {(avisosUltima[i.id] ?? []).map((a, k) => <p key={k} className="alerta pequeno">{a}</p>)}
          </div>
        ))}
        <form action={sincronizarAgora}>
          <BotaoEnviar texto="Buscar dados agora" textoEnviando="Buscando, pode levar alguns minutos…" />
        </form>
        {!temAviso && temSecret && (
          <form action={ligarAvisos}>
            <BotaoEnviar texto="Ligar avisos automáticos da Pluggy" classe="secundario" />
          </form>
        )}
      </section>

      <section className="cartao">
        <h2>Aparelhos cadastrados</h2>
        <ul className="lista">
          {aparelhos.map((r, k) => (
            <li key={k}><span>{r.aparelho}</span><span className="suave">desde {r.desde}</span></li>
          ))}
        </ul>
        <form action="/api/auth/logout" method="post">
          <button className="secundario" type="submit">Sair deste aparelho</button>
        </form>
      </section>
    </main>
  );
}
