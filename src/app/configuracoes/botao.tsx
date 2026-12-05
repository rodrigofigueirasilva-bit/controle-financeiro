'use client';
import { useFormStatus } from 'react-dom';

export function BotaoEnviar({ texto, textoEnviando, classe }: { texto: string; textoEnviando?: string; classe?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={classe}>
      {pending ? textoEnviando ?? 'Aguarde…' : texto}
    </button>
  );
}
