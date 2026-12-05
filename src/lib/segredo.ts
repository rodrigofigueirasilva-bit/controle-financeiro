// Cifra os segredos guardados no banco (AES-256-GCM).
// A chave fica num arquivo do servidor, fora do banco, para que uma cópia do banco
// sozinha não revele a chave da Pluggy.
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

let chaveCache: Buffer | null = null;

function chave(): Buffer {
  if (chaveCache) return chaveCache;
  if (process.env.CHAVE_CRIPTO) {
    chaveCache = Buffer.from(process.env.CHAVE_CRIPTO, 'base64');
  } else {
    const arquivo = process.env.CHAVE_ARQUIVO ?? '/data/chave';
    if (!existsSync(/*turbopackIgnore: true*/ arquivo)) {
      mkdirSync(/*turbopackIgnore: true*/ dirname(arquivo), { recursive: true });
      writeFileSync(/*turbopackIgnore: true*/ arquivo, randomBytes(32).toString('base64'), { mode: 0o600, flag: 'wx' });
    }
    chaveCache = Buffer.from(readFileSync(/*turbopackIgnore: true*/ arquivo, 'utf8').trim(), 'base64');
  }
  if (chaveCache.length !== 32) throw new Error('Chave de criptografia inválida');
  return chaveCache;
}

export function cifrar(texto: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', chave(), iv);
  const dados = Buffer.concat([c.update(texto, 'utf8'), c.final()]);
  return ['v1', iv.toString('base64'), c.getAuthTag().toString('base64'), dados.toString('base64')].join('.');
}

export function decifrar(pacote: string): string {
  const [v, iv, tag, dados] = pacote.split('.');
  if (v !== 'v1') throw new Error('Formato de segredo desconhecido');
  const d = createDecipheriv('aes-256-gcm', chave(), Buffer.from(iv, 'base64'));
  d.setAuthTag(Buffer.from(tag, 'base64'));
  return Buffer.concat([d.update(Buffer.from(dados, 'base64')), d.final()]).toString('utf8');
}
