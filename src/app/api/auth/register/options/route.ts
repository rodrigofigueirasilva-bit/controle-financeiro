import { NextResponse } from 'next/server';
import { generateRegistrationOptions } from '@simplewebauthn/server';
import type { AuthenticatorTransport } from '@simplewebauthn/server';
import { pool } from '@/lib/db';
import { config } from '@/lib/config';
import { codigoValido } from '@/lib/cadastro';
import { guardarDesafio } from '@/lib/desafio';

export async function POST(req: Request) {
  const { codigo } = await req.json().catch(() => ({}));
  if (typeof codigo !== 'string') return NextResponse.json({ erro: 'Informe o código.' }, { status: 400 });

  const situacao = await codigoValido(codigo);
  if (situacao === 'bloqueado')
    return NextResponse.json({ erro: 'Muitas tentativas. Aguarde uma hora.' }, { status: 429 });
  if (situacao === 'invalido')
    return NextResponse.json({ erro: 'Código inválido ou vencido.' }, { status: 403 });

  const { rows } = await pool.query('SELECT id, transportes FROM credenciais');
  const opcoes = await generateRegistrationOptions({
    rpName: config.rpName,
    rpID: config.rpId,
    userName: 'rodrigo',
    userDisplayName: 'Rodrigo',
    userID: new TextEncoder().encode('rodrigo'),
    attestationType: 'none',
    excludeCredentials: rows.map((r) => ({
      id: r.id,
      transports: r.transportes ? (r.transportes.split(',') as AuthenticatorTransport[]) : undefined,
    })),
    authenticatorSelection: { residentKey: 'preferred', userVerification: 'required' },
  });
  await guardarDesafio(opcoes.challenge, 'cadastro');
  return NextResponse.json(opcoes);
}
