import { NextResponse } from 'next/server';
import { verifyAuthenticationResponse } from '@simplewebauthn/server';
import type { AuthenticatorTransport } from '@simplewebauthn/server';
import { pool } from '@/lib/db';
import { config } from '@/lib/config';
import { consumirDesafio } from '@/lib/desafio';
import { criarSessao } from '@/lib/sessao';

export async function POST(req: Request) {
  const { resposta } = (await req.json().catch(() => ({}))) ?? {};
  if (!resposta?.id) return NextResponse.json({ erro: 'Dados incompletos.' }, { status: 400 });

  const desafio = await consumirDesafio('login');
  if (!desafio) return NextResponse.json({ erro: 'O pedido expirou. Tente de novo.' }, { status: 400 });

  const { rows } = await pool.query('SELECT * FROM credenciais WHERE id = $1', [resposta.id]);
  const cred = rows[0];
  if (!cred) return NextResponse.json({ erro: 'Aparelho não cadastrado.' }, { status: 403 });

  let verificacao;
  try {
    verificacao = await verifyAuthenticationResponse({
      response: resposta,
      expectedChallenge: desafio,
      expectedOrigin: config.origin,
      expectedRPID: config.rpId,
      requireUserVerification: true,
      credential: {
        id: cred.id,
        publicKey: new Uint8Array(cred.chave_publica),
        counter: Number(cred.contador),
        transports: cred.transportes ? (cred.transportes.split(',') as AuthenticatorTransport[]) : undefined,
      },
    });
  } catch {
    return NextResponse.json({ erro: 'Não foi possível validar a biometria.' }, { status: 403 });
  }
  if (!verificacao.verified) return NextResponse.json({ erro: 'Biometria não confirmada.' }, { status: 403 });

  await pool.query('UPDATE credenciais SET contador = $1, usada_em = now() WHERE id = $2', [
    verificacao.authenticationInfo.newCounter,
    cred.id,
  ]);
  await criarSessao(cred.id);
  return NextResponse.json({ ok: true });
}
