import { NextResponse } from 'next/server';
import { verifyRegistrationResponse } from '@simplewebauthn/server';
import { pool } from '@/lib/db';
import { config } from '@/lib/config';
import { consumirCodigo } from '@/lib/cadastro';
import { consumirDesafio } from '@/lib/desafio';
import { criarSessao } from '@/lib/sessao';

export async function POST(req: Request) {
  const corpo = await req.json().catch(() => ({}));
  const { codigo, aparelho, resposta } = corpo ?? {};
  const nome = typeof aparelho === 'string' && aparelho.trim() ? aparelho.trim().slice(0, 60) : 'Aparelho';
  if (typeof codigo !== 'string' || !resposta)
    return NextResponse.json({ erro: 'Dados incompletos.' }, { status: 400 });

  const desafio = await consumirDesafio('cadastro');
  if (!desafio) return NextResponse.json({ erro: 'O pedido expirou. Tente de novo.' }, { status: 400 });

  let verificacao;
  try {
    verificacao = await verifyRegistrationResponse({
      response: resposta,
      expectedChallenge: desafio,
      expectedOrigin: config.origin,
      expectedRPID: config.rpId,
      requireUserVerification: true,
    });
  } catch {
    return NextResponse.json({ erro: 'Não foi possível validar a biometria.' }, { status: 400 });
  }
  if (!verificacao.verified || !verificacao.registrationInfo)
    return NextResponse.json({ erro: 'Biometria não confirmada.' }, { status: 400 });

  // O código só é gasto quando a biometria foi validada.
  if (!(await consumirCodigo(codigo)))
    return NextResponse.json({ erro: 'Código inválido ou já usado.' }, { status: 403 });

  const { credential } = verificacao.registrationInfo;
  await pool.query(
    `INSERT INTO credenciais (id, chave_publica, contador, transportes, aparelho) VALUES ($1, $2, $3, $4, $5)`,
    [credential.id, Buffer.from(credential.publicKey), credential.counter, (credential.transports ?? []).join(','), nome],
  );
  await criarSessao(credential.id);
  return NextResponse.json({ ok: true });
}
