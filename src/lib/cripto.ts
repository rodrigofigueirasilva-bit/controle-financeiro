import { createHash, randomBytes } from 'node:crypto';

export const sha256 = (valor: string) => createHash('sha256').update(valor).digest('hex');
export const aleatorio = (bytes = 32) => randomBytes(bytes).toString('base64url');

// Normaliza o código digitado: aceita minúsculas, espaços e hífen.
export const normalizarCodigo = (codigo: string) =>
  codigo.toUpperCase().replace(/[^A-Z0-9]/g, '');
