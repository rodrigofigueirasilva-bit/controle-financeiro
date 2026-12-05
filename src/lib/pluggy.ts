// Cliente mínimo da API da Pluggy. Só leitura: nenhuma chamada movimenta dinheiro.
import { lerConfig } from './configuracoes';

const BASE = process.env.PLUGGY_API_URL ?? 'https://api.pluggy.ai';

let cache: { chave: string; validaAte: number; id: string } | null = null;

export class ErroPluggy extends Error {
  constructor(public status: number, mensagem: string) {
    super(mensagem);
  }
}

export async function gerarApiKey(clientId: string, clientSecret: string): Promise<string> {
  const r = await fetch(`${BASE}/auth`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ clientId, clientSecret }),
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new ErroPluggy(r.status, r.status === 401 || r.status === 403 ? 'Client ID ou Client Secret recusados pela Pluggy' : `Pluggy respondeu ${r.status}`);
  const j = (await r.json()) as { apiKey?: string };
  if (!j.apiKey) throw new ErroPluggy(500, 'Resposta da Pluggy sem apiKey');
  return j.apiKey;
}

async function apiKey(): Promise<string> {
  const clientId = await lerConfig('pluggy_client_id');
  const clientSecret = await lerConfig('pluggy_client_secret');
  if (!clientId || !clientSecret) throw new ErroPluggy(0, 'Chaves da Pluggy ainda não cadastradas');
  if (cache && cache.id === clientId && cache.validaAte > Date.now()) return cache.chave;
  const chave = await gerarApiKey(clientId, clientSecret);
  cache = { chave, id: clientId, validaAte: Date.now() + 100 * 60 * 1000 };
  return chave;
}

export function esquecerApiKey() {
  cache = null;
}

type Params = Record<string, string | number | undefined>;

export async function pluggyGet<T = any>(caminho: string, params: Params = {}, tentativa = 0): Promise<T> {
  const url = new URL(BASE + caminho);
  for (const [k, v] of Object.entries(params)) if (v !== undefined) url.searchParams.set(k, String(v));
  const r = await fetch(url, {
    headers: { 'X-API-KEY': await apiKey(), accept: 'application/json' },
    signal: AbortSignal.timeout(60000),
  });
  if (r.status === 401 && tentativa === 0) {
    esquecerApiKey();
    return pluggyGet(caminho, params, 1);
  }
  if ((r.status === 429 || r.status >= 500) && tentativa < 3) {
    await new Promise((ok) => setTimeout(ok, 2000 * (tentativa + 1)));
    return pluggyGet(caminho, params, tentativa + 1);
  }
  if (!r.ok) throw new ErroPluggy(r.status, `GET ${caminho} respondeu ${r.status}`);
  return (await r.json()) as T;
}

export async function pluggyPost<T = any>(caminho: string, corpo: unknown): Promise<T> {
  const r = await fetch(BASE + caminho, {
    method: 'POST',
    headers: { 'X-API-KEY': await apiKey(), 'content-type': 'application/json' },
    body: JSON.stringify(corpo),
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new ErroPluggy(r.status, `POST ${caminho} respondeu ${r.status}`);
  return (await r.json()) as T;
}

// Percorre todas as páginas de uma listagem paginada da Pluggy.
export async function pluggyTodas<T = any>(caminho: string, params: Params = {}): Promise<T[]> {
  const todas: T[] = [];
  for (let pagina = 1; pagina <= 200; pagina++) {
    const j = await pluggyGet<{ results?: T[]; totalPages?: number }>(caminho, { ...params, pageSize: 500, page: pagina });
    todas.push(...(j.results ?? []));
    if (!j.totalPages || pagina >= j.totalPages) break;
  }
  return todas;
}
