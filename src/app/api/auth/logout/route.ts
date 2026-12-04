import { NextResponse } from 'next/server';
import { encerrarSessao } from '@/lib/sessao';
import { config } from '@/lib/config';

export async function POST() {
  await encerrarSessao();
  return NextResponse.redirect(new URL('/login', config.origin), 303);
}
