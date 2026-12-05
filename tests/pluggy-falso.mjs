// Servidor falso da Pluggy, só para testes locais.
import http from 'node:http';
const ITEM = '8efd48e7-19f3-4d5e-8520-ac05bd2fa6a6';
const ITEM2 = '11111111-2222-3333-4444-555555555555';
const resp = (res, code, body) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'POST' && u.pathname === '/auth') {
    let b = ''; req.on('data', (d) => (b += d)); req.on('end', () => {
      const j = JSON.parse(b);
      j.clientSecret === 'segredo-certo' ? resp(res, 200, { apiKey: 'chave-teste' }) : resp(res, 401, { message: 'no' });
    });
    return;
  }
  if (req.headers['x-api-key'] !== 'chave-teste') return resp(res, 401, {});
  if (u.pathname === `/items/${ITEM}`) return resp(res, 200, { id: ITEM, status: 'UPDATED', executionStatus: 'SUCCESS', lastUpdatedAt: '2026-12-04T09:00:00Z', connector: { name: 'BTG Pactual' } });
  if (u.pathname === `/items/${ITEM2}`) return resp(res, 200, { id: ITEM2, status: 'UPDATED', lastUpdatedAt: '2026-12-04T08:00:00Z', connector: { name: 'EQI' } });
  if (u.pathname === '/accounts') return resp(res, 200, { results: u.searchParams.get('itemId') === ITEM ? [
    { id: 'acc1', type: 'BANK', subtype: 'CHECKING_ACCOUNT', name: 'Conta corrente', number: '123', balance: 61890.12, currencyCode: 'BRL' },
    { id: 'cc1', type: 'CREDIT', subtype: 'CREDIT_CARD', name: 'Black', balance: 18320.44, creditData: { creditLimit: 100000, availableCreditLimit: 81679.56, balanceDueDate: '2026-12-10' } },
  ] : [] });
  if (u.pathname === '/transactions') {
    const page = Number(u.searchParams.get('page'));
    const acc = u.searchParams.get('accountId');
    const base = acc === 'acc1'
      ? [{ id: 't1', date: '2026-11-05T00:00:00Z', description: 'PIX RECEBIDO FPSV', amount: 120000, type: 'CREDIT', paymentData: { payer: { name: 'FPSV ADVOGADOS', documentNumber: { type: 'CNPJ', value: '00.000.000/0001-00' } }, paymentMethod: 'PIX' } },
         { id: 't2', date: '2026-12-03T00:00:00Z', description: 'PIX PADARIA', amount: -38.5, type: 'DEBIT' }]
      : [{ id: 't3', date: '2026-12-01T00:00:00Z', description: 'AMAZON 3/6', amount: 249.9, type: 'DEBIT', creditCardMetadata: { installmentNumber: 3, totalInstallments: 6, totalAmount: 1499.4, purchaseDate: '2026-10-01' } }];
    return resp(res, 200, { total: base.length * 2, totalPages: 2, page, results: base.map((t) => ({ ...t, id: t.id + '-p' + page })) });
  }
  if (u.pathname === '/investments') return resp(res, 200, { totalPages: 1, results: u.searchParams.get('itemId') === ITEM2 ? [
    { id: 'inv1', name: 'CDB Banco X', code: null, type: 'FIXED_INCOME', subtype: 'CDB', balance: 500000, dueDate: '2028-05-10T00:00:00Z', rate: 102, rateType: 'CDI' },
    { id: 'inv2', name: 'Fundo DI', code: '12.345.678/0001-90', type: 'MUTUAL_FUND', balance: 312300 },
  ] : [] });
  if (u.pathname.startsWith('/investments/')) return resp(res, 200, { totalPages: 1, results: [{ id: 'm-' + u.pathname.split('/')[2], type: 'BUY', amount: 1000, date: '2026-12-02T00:00:00Z' }] });
  if (u.pathname === '/loans') return u.searchParams.get('itemId') === ITEM ? resp(res, 200, { results: [] }) : resp(res, 404, {});
  if (u.pathname === '/webhooks') return resp(res, 200, { id: 'wh1' });
  resp(res, 404, {});
}).listen(4010, () => console.log('pluggy falso em 4010'));
