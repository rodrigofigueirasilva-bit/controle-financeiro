import { NextResponse } from 'next/server';
import { generateAuthenticationOptions } from '@simplewebauthn/server';
import type { AuthenticatorTransport } from '@simplewebauthn/server';
import { pool } from '@/lib/db';
import { config } from '@/lib/config';
import { guardarDesafio } from '@/lib/desafio';

export async function POST() {
  const { rows } = await pool.query('SELECT id, transportes FROM credenciais');
  if (rows.length === 0)
    return NextResponse.json({ erro: 'Nenhum aparelho cadastrado ainda.' }, { status: 404 });
  const opcoes = await generateAuthenticationOptions({
    rpID: config.rpId,
    userVerification: 'required',
    allowCredentials: rows.map((r) => ({
      id: r.id,
      transports: r.transportes ? (r.transportes.split(',') as AuthenticatorTransport[]) : undefined,
    })),
  });
  await guardarDesafio(opcoes.challenge, 'login');
  return NextResponse.json(opcoes);
}
