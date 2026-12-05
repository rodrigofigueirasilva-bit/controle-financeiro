// Busca os dados de cada conexão do Meu Pluggy e grava no banco do app.
import { pool } from './db';
import { pluggyGet, pluggyTodas, ErroPluggy } from './pluggy';

const TRAVA = 4711_2026; // trava do Postgres para não rodar duas sincronizações ao mesmo tempo

const dia = (v: unknown): string | null => (typeof v === 'string' && v.length >= 10 ? v.slice(0, 10) : null);
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && !isNaN(Number(v)) ? Number(v) : null);
const primeiro = (o: any, campos: string[]) => {
  for (const c of campos) {
    const v = c.split('.').reduce((a: any, k) => (a == null ? a : a[k]), o);
    if (v !== undefined && v !== null) return v;
  }
  return null;
};
const hojeSP = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());

function desde(dias: number) {
  const d = new Date(Date.now() - dias * 86400000);
  return d.toISOString().slice(0, 10);
}

type Resumo = { item: string; instituicao?: string; contas: number; transacoes: number; aplicacoes: number; movimentos: number; emprestimos: number; avisos: string[]; erro?: string };

async function sincronizarItem(itemId: string): Promise<Resumo> {
  const res: Resumo = { item: itemId, contas: 0, transacoes: 0, aplicacoes: 0, movimentos: 0, emprestimos: 0, avisos: [] };
  const item = await pluggyGet<any>(`/items/${itemId}`);
  res.instituicao = item?.connector?.name;
  await pool.query(
    `UPDATE itens SET instituicao = $2, status = $3, status_execucao = $4, atualizado_banco_em = $5,
            consentimento_expira_em = $6, produtos = $7, erro = $8 WHERE id = $1`,
    [
      itemId,
      item?.connector?.name ?? null,
      item?.status ?? null,
      item?.executionStatus ?? null,
      item?.lastUpdatedAt ?? null,
      primeiro(item, ['consentExpiresAt', 'consent.expiresAt']),
      Array.isArray(item?.products) ? item.products.join(',') : null,
      item?.error?.message ?? null,
    ],
  );

  // Contas e cartões
  const contas = (await pluggyGet<any>('/accounts', { itemId })).results ?? [];
  for (const c of contas) {
    await pool.query(
      `INSERT INTO contas (id, item_id, tipo, subtipo, nome, numero, saldo, moeda, limite, limite_disponivel, vencimento_fatura, fechamento_fatura, dados, atualizada_em)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13, now())
       ON CONFLICT (id) DO UPDATE SET tipo=$3, subtipo=$4, nome=$5, numero=$6, saldo=$7, moeda=$8, limite=$9, limite_disponivel=$10,
         vencimento_fatura=$11, fechamento_fatura=$12, dados=$13, atualizada_em=now()`,
      [
        c.id, itemId, c.type ?? null, c.subtype ?? null, c.marketingName || c.name || null, c.number ?? null,
        num(c.balance), c.currencyCode ?? null,
        num(c.creditData?.creditLimit), num(c.creditData?.availableCreditLimit),
        dia(c.creditData?.balanceDueDate), dia(c.creditData?.balanceCloseDate),
        JSON.stringify(c),
      ],
    );
    res.contas++;
    const { rows } = await pool.query(`SELECT max(data)::text AS ult FROM transacoes WHERE conta_id = $1`, [c.id]);
    // Primeira carga: até 1 ano. Depois: refaz os últimos 20 dias para pegar lançamentos que mudaram de status.
    const de = rows[0]?.ult ? new Date(new Date(rows[0].ult).getTime() - 20 * 86400000).toISOString().slice(0, 10) : desde(366);
    const trs = await pluggyTodas<any>('/transactions', { accountId: c.id, from: de });
    for (const t of trs) {
      const pd = t.paymentData ?? {};
      const cc = t.creditCardMetadata ?? {};
      await pool.query(
        `INSERT INTO transacoes (id, conta_id, data, descricao, valor, tipo, status, categoria_pluggy, pagador_nome, pagador_documento,
            recebedor_nome, recebedor_documento, metodo, parcela_numero, parcelas_total, valor_total_compra, data_compra, dados)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
         ON CONFLICT (id) DO UPDATE SET data=$3, descricao=$4, valor=$5, tipo=$6, status=$7, categoria_pluggy=$8, pagador_nome=$9,
            pagador_documento=$10, recebedor_nome=$11, recebedor_documento=$12, metodo=$13, parcela_numero=$14, parcelas_total=$15,
            valor_total_compra=$16, data_compra=$17, dados=$18`,
        [
          t.id, c.id, dia(t.date), t.description ?? t.descriptionRaw ?? null, num(t.amount) ?? 0, t.type ?? null, t.status ?? null,
          t.category ?? null, pd.payer?.name ?? null, pd.payer?.documentNumber?.value ?? null,
          pd.receiver?.name ?? null, pd.receiver?.documentNumber?.value ?? null, pd.paymentMethod ?? null,
          num(cc.installmentNumber), num(cc.totalInstallments), num(cc.totalAmount), dia(cc.purchaseDate),
          JSON.stringify(t),
        ],
      );
      res.transacoes++;
    }
  }
  if (contas.some((c: any) => c.type === 'BANK') && !contas.some((c: any) => c.type === 'CREDIT')) {
    res.avisos.push('Nenhum cartão de crédito compartilhado nesta conexão');
  }

  // Aplicações e suas movimentações
  try {
    const apls = await pluggyTodas<any>('/investments', { itemId });
    for (const a of apls) {
      await pool.query(
        `INSERT INTO aplicacoes (id, item_id, nome, codigo, isin, tipo, subtipo, emissor, saldo, valor_aplicado, vencimento, taxa, indexador, status, dados, atualizada_em)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15, now())
         ON CONFLICT (id) DO UPDATE SET nome=$3, codigo=$4, isin=$5, tipo=$6, subtipo=$7, emissor=$8, saldo=$9, valor_aplicado=$10,
           vencimento=$11, taxa=$12, indexador=$13, status=$14, dados=$15, atualizada_em=now()`,
        [
          a.id, itemId, a.name ?? null, a.code ?? null, a.isin ?? null, a.type ?? null, a.subtype ?? null,
          primeiro(a, ['issuer', 'issuerName']), num(a.balance), num(primeiro(a, ['amountOriginal', 'amount'])),
          dia(a.dueDate), num(primeiro(a, ['rate', 'annualRate'])), a.rateType ?? null, a.status ?? null, JSON.stringify(a),
        ],
      );
      res.aplicacoes++;
      try {
        const movs = await pluggyTodas<any>(`/investments/${a.id}/transactions`);
        for (const m of movs) {
          await pool.query(
            `INSERT INTO mov_aplicacoes (id, aplicacao_id, data, tipo, valor, quantidade, descricao, dados)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
             ON CONFLICT (id) DO UPDATE SET data=$3, tipo=$4, valor=$5, quantidade=$6, descricao=$7, dados=$8`,
            [m.id, a.id, dia(primeiro(m, ['date', 'tradeDate'])), primeiro(m, ['type', 'movementType']), num(primeiro(m, ['amount', 'value'])), num(m.quantity), m.description ?? null, JSON.stringify(m)],
          );
          res.movimentos++;
        }
      } catch (e) {
        if (!(e instanceof ErroPluggy && e.status === 404)) res.avisos.push(`Movimentações de ${a.name ?? a.id}: ${(e as Error).message}`);
      }
    }
  } catch (e) {
    if (!(e instanceof ErroPluggy && (e.status === 404 || e.status === 403))) res.avisos.push(`Aplicações: ${(e as Error).message}`);
  }

  // Empréstimos e financiamentos (o do Cap Ferrat, se o Bradesco compartilhar)
  try {
    const emps = (await pluggyGet<any>('/loans', { itemId, pageSize: 500 })).results ?? [];
    for (const e of emps) {
      const saldo = num(primeiro(e, ['outstandingBalance', 'contractOutstandingBalance', 'balance', 'payments.contractOutstandingBalance']));
      await pool.query(
        `INSERT INTO emprestimos (id, item_id, nome, contrato, saldo_devedor, dados, atualizada_em) VALUES ($1,$2,$3,$4,$5,$6, now())
         ON CONFLICT (id) DO UPDATE SET nome=$3, contrato=$4, saldo_devedor=$5, dados=$6, atualizada_em=now()`,
        [e.id, itemId, primeiro(e, ['productName', 'type', 'productType']), primeiro(e, ['contractNumber', 'ipocCode']), saldo, JSON.stringify(e)],
      );
      res.emprestimos++;
    }
  } catch (e) {
    if (!(e instanceof ErroPluggy && (e.status === 404 || e.status === 403))) res.avisos.push(`Empréstimos: ${(e as Error).message}`);
  }

  // Fotografia do dia
  const hoje = hojeSP();
  await pool.query(
    `INSERT INTO saldos_diarios (dia, tipo, ref_id, valor)
       SELECT $1::date, 'conta', id, saldo FROM contas WHERE item_id = $2 AND saldo IS NOT NULL
     UNION ALL SELECT $1::date, 'aplicacao', id, saldo FROM aplicacoes WHERE item_id = $2 AND saldo IS NOT NULL
     UNION ALL SELECT $1::date, 'emprestimo', id, saldo_devedor FROM emprestimos WHERE item_id = $2 AND saldo_devedor IS NOT NULL
     ON CONFLICT (dia, tipo, ref_id) DO UPDATE SET valor = EXCLUDED.valor`,
    [hoje, itemId],
  );
  await pool.query('UPDATE itens SET sincronizado_em = now() WHERE id = $1', [itemId]);
  return res;
}

export async function sincronizar(origem: string, somenteItem?: string) {
  const cliente = await pool.connect();
  try {
    const { rows: trava } = await cliente.query('SELECT pg_try_advisory_lock($1) AS ok', [TRAVA]);
    if (!trava[0].ok) return { ok: false, motivo: 'Já existe uma sincronização em andamento' };
    const { rows: log } = await pool.query(`INSERT INTO sincronizacoes (origem) VALUES ($1) RETURNING id`, [origem]);
    const { rows: itens } = await pool.query(
      `SELECT id FROM itens WHERE ativo ${somenteItem ? 'AND id = $1' : ''} ORDER BY criado_em`,
      somenteItem ? [somenteItem] : [],
    );
    const resumos: Resumo[] = [];
    for (const { id } of itens) {
      try {
        resumos.push(await sincronizarItem(id));
      } catch (e) {
        const msg = (e as Error).message;
        resumos.push({ item: id, contas: 0, transacoes: 0, aplicacoes: 0, movimentos: 0, emprestimos: 0, avisos: [], erro: msg });
        await pool.query('UPDATE itens SET erro = $2 WHERE id = $1', [id, msg]);
      }
    }
    const ok = resumos.every((r) => !r.erro);
    await pool.query(`UPDATE sincronizacoes SET fim = now(), ok = $2, resumo = $3, erro = $4 WHERE id = $1`, [
      log[0].id, ok, JSON.stringify(resumos), ok ? null : resumos.filter((r) => r.erro).map((r) => `${r.item}: ${r.erro}`).join('; '),
    ]);
    return { ok, resumos };
  } finally {
    await cliente.query('SELECT pg_advisory_unlock($1)', [TRAVA]).catch(() => {});
    cliente.release();
  }
}
