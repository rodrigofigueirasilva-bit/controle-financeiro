'use client';
import { useState } from 'react';
import { startAuthentication } from '@simplewebauthn/browser';

export default function Login() {
  const [erro, setErro] = useState('');
  const [aguardando, setAguardando] = useState(false);

  async function entrar() {
    setErro('');
    setAguardando(true);
    try {
      const r = await fetch('/api/auth/login/options', { method: 'POST' });
      const opcoes = await r.json();
      if (!r.ok) throw new Error(opcoes.erro);
      const resposta = await startAuthentication({ optionsJSON: opcoes });
      const v = await fetch('/api/auth/login/verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ resposta }),
      });
      const fim = await v.json();
      if (!v.ok) throw new Error(fim.erro);
      window.location.href = '/';
    } catch (e) {
      const msg = e instanceof Error ? e.message : '';
      setErro(msg.includes('NotAllowed') || msg.includes('cancel') ? 'Biometria cancelada.' : msg || 'Não foi possível entrar.');
    } finally {
      setAguardando(false);
    }
  }

  return (
    <main>
      <h1>Controle Financeiro</h1>
      <p className="suave">Acesso restrito.</p>
      <div className="cartao">
        <button onClick={entrar} disabled={aguardando}>
          {aguardando ? 'Aguardando biometria…' : 'Entrar com biometria'}
        </button>
        {erro && <p className="erro">{erro}</p>}
      </div>
      <p className="suave" style={{ marginTop: 24 }}>
        Aparelho novo? <a href="/cadastrar">Cadastrar este aparelho</a>
      </p>
    </main>
  );
}
