import Link from 'next/link';
import { exigirSessao } from '@/lib/sessao';
import { pool } from '@/lib/db';
import { brl, dataHora, data } from '@/lib/formato';

export const dynamic = 'force-dynamic';

const nomeItem = (r: { apelido: string | null; instituicao: string | null }) => r.apelido ?? r.instituicao ?? 'Banco';

export default async function Inicio() {
  await exigirSessao();
  // A mesma conta pode vir por duas conexões (por exemplo BTG e BTG Investimentos): conta uma vez só.
  const { rows: contas } = await pool.query(`
    SELECT * FROM (
      SELECT DISTINCT ON (c.tipo, COALESCE(NULLIF(c.numero, ''), c.id)) c.*, i.apelido, i.instituicao, i.criado_em AS item_criado
        FROM contas c JOIN itens i ON i.id = c.item_id
       WHERE i.ativo
       ORDER BY c.tipo, COALESCE(NULLIF(c.numero, ''), c.id), c.atualizada_em DESC
    ) x ORDER BY tipo, item_criado, nome`);
  const { rows: apl } = await pool.query(`
    SELECT i.id, i.apelido, i.instituicao, count(a.*)::int AS n, sum(a.saldo) AS total
      FROM itens i JOIN aplicacoes a ON a.item_id = i.id WHERE i.ativo GROUP BY i.id ORDER BY total DESC NULLS LAST`);
  const { rows: emp } = await pool.query(`
    SELECT e.*, i.apelido, i.instituicao FROM emprestimos e JOIN itens i ON i.id = e.item_id WHERE i.ativo ORDER BY e.saldo_devedor DESC NULLS LAST`);
  const { rows: itens } = await pool.query(`SELECT apelido, instituicao, atualizado_banco_em, status FROM itens WHERE ativo ORDER BY criado_em`);

  const bancos = contas.filter((c) => c.tipo === 'BANK');
  const cartoes = contas.filter((c) => c.tipo === 'CREDIT');
  const somaContas = bancos.reduce((s, c) => s + Number(c.saldo ?? 0), 0);
  const somaApl = apl.reduce((s, a) => s + Number(a.total ?? 0), 0);
  const somaFaturas = cartoes.reduce((s, c) => s + Number(c.saldo ?? 0), 0);
  const semDados = contas.length === 0 && apl.length === 0;

  return (
    <main>
      <div className="topo">
        <div>
          <span className="suave pequeno">Etapa 3 · saldos</span>
          <h1>Olá, Rodrigo</h1>
        </div>
        <Link href="/configuracoes" className="engrenagem" aria-label="Configurações">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
        </Link>
      </div>

      {semDados ? (
        <div className="cartao">
          <strong>Ainda sem dados dos bancos</strong>
          <p className="suave">Cadastre as chaves da Pluggy e as conexões do Meu Pluggy em Configurações. A primeira busca traz até 12 meses de lançamentos.</p>
          <Link href="/configuracoes" className="botao">Abrir configurações</Link>
        </div>
      ) : (
        <>
          <div className="destaque">
            <div className="destaque-rotulo">Contas e aplicações</div>
            <div className="destaque-valor">{brl(somaContas + somaApl)}</div>
            <div className="destaque-linha"><span>Em conta {brl(somaContas)}</span><span>Aplicado {brl(somaApl)}</span></div>
          </div>

          <section className="cartao">
            <h2>Contas</h2>
            <ul className="lista">
              {bancos.map((c) => (
                <li key={c.id}><span>{nomeItem(c)}<span className="suave pequeno bloco">{c.nome}</span></span><span className="num">{brl(c.saldo)}</span></li>
              ))}
              {bancos.length === 0 && <li className="suave">Nenhuma conta compartilhada</li>}
            </ul>
          </section>

          <section className="cartao">
            <h2>Cartões</h2>
            <ul className="lista">
              {cartoes.map((c) => (
                <li key={c.id}>
                  <span>{nomeItem(c)}<span className="suave pequeno bloco">{c.nome}{c.vencimento_fatura ? ` · vence ${data(c.vencimento_fatura)}` : ''}</span></span>
                  <span className="num direita">{brl(c.saldo)}<span className="suave pequeno bloco">disponível {brl(c.limite_disponivel)}</span></span>
                </li>
              ))}
              {cartoes.length === 0 && <li className="suave">Nenhum cartão compartilhado ainda</li>}
            </ul>
            {cartoes.length > 0 && <p className="suave pequeno">Total das faturas em aberto {brl(somaFaturas)}</p>}
          </section>

          <section className="cartao">
            <h2>Aplicações</h2>
            <ul className="lista">
              {apl.map((a) => (
                <li key={a.id}><span>{nomeItem(a)}<span className="suave pequeno bloco">{a.n} {a.n === 1 ? 'ativo' : 'ativos'}</span></span><span className="num">{brl(a.total)}</span></li>
              ))}
              {apl.length === 0 && <li className="suave">Nenhuma aplicação compartilhada</li>}
            </ul>
          </section>

          {emp.length > 0 && (
            <section className="cartao">
              <h2>Empréstimos e financiamentos</h2>
              <ul className="lista">
                {emp.map((e) => (
                  <li key={e.id}><span>{nomeItem(e)}<span className="suave pequeno bloco">{e.nome}</span></span><span className="num">{brl(e.saldo_devedor)}</span></li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {itens.length > 0 && (
        <section className="cartao">
          <h2>Última atualização dos bancos</h2>
          <ul className="lista pequeno">
            {itens.map((i, k) => (
              <li key={k}><span>{nomeItem(i)}</span><span className={i.status && i.status !== 'UPDATED' ? 'erro' : 'suave'}>{dataHora(i.atualizado_banco_em)}</span></li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
