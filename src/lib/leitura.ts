// Acesso só de leitura usado pelo Claude para conferir o app.
// Guarda apenas o hash da chave; a chave em si nunca fica no código.
import { createHash, timingSafeEqual } from 'node:crypto';

const HASH_LEITURA = 'ff8882658e844b16a55cbd38612fbd80068721b3a983fb03db9dbc5db1f87f2e';

export function leituraAutorizada(req: Request): boolean {
  const cab = req.headers.get('authorization') ?? '';
  const chave = cab.startsWith('Bearer ') ? cab.slice(7).trim() : '';
  if (!chave) return false;
  const a = createHash('sha256').update(chave).digest();
  const b = Buffer.from(HASH_LEITURA, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}
