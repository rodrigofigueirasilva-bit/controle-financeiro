'use client';
import { useState } from 'react';
import { startRegistration } from '@simplewebauthn/browser';

export default function Cadastrar() {
  const [codigo, setCodigo] = useState('');
  const [aparelho, setAparelho] = useState('');
  const [erro, setErro] = useState('');
  const [aguardando, setAguardando] = useState(false);

  async function cadastrar(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    setAguardando(true);
    try {
      const r = await fetch('/api/auth/register/options', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ codigo }),
      });
      const opcoes = await r.json();
      if (!r.ok) throw new Error(opcoes.erro);
      const resposta = await startRegistration({ optionsJSON: opcoes });
      const v = await fetch('/api/auth/register/verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ codigo, aparelho, resposta }),
      });
      const fim = await v.json();
      if (!v.ok) throw new Error(fim.erro);
      window.location.href = '/';
    } catch (e) {
      const msg = e instanceof Error ? e.message : '';
      setErro(msg.includes('NotAllowed') || msg.includes('cancel') ? 'Biometria cancelada.' : msg || 'Não foi possível cadastrar.');
    } finally {
      setAguardando(false);
    }
  }

  return (
    <main>
      <h1>Cadastrar aparelho</h1>
      <p className="suave">Use o código de cadastro que o Claude gerou no servidor. Ele vale por 30 minutos e uma única vez.</p>
      <form className="cartao" onSubmit={cadastrar}>
        <label htmlFor="codigo">Código de cadastro</label>
        <input id="codigo" className="codigo" value={codigo} onChange={(e) => setCodigo(e.target.value)}
          autoComplete="one-time-code" autoCapitalize="characters" placeholder="XXXX-XXXX" required />
        <label htmlFor="aparelho">Nome deste aparelho</label>
        <input id="aparelho" value={aparelho} onChange={(e) => setAparelho(e.target.value)} placeholder="Ex.: iPhone, PC do escritório" />
        <button type="submit" disabled={aguardando}>{aguardando ? 'Aguardando biometria…' : 'Cadastrar com biometria'}</button>
        {erro && <p className="erro">{erro}</p>}
      </form>
      <p className="suave" style={{ marginTop: 24 }}><a href="/login">Voltar para o login</a></p>
    </main>
  );
}
