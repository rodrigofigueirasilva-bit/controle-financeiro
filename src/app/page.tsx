import { exigirSessao } from '@/lib/sessao';
import { pool } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Inicio() {
  const sessao = await exigirSessao();
  const { rows } = await pool.query(
    `SELECT aparelho, to_char(criada_em AT TIME ZONE 'America/Sao_Paulo', 'DD/MM/YYYY') AS desde FROM credenciais ORDER BY criada_em`,
  );
  return (
    <main>
      <span className="selo">Etapa 2</span>
      <h1 style={{ marginTop: 12 }}>Olá, Rodrigo</h1>
      <p className="suave">Você entrou pelo aparelho {sessao.aparelho ?? 'cadastrado'}. Os dados financeiros entram na etapa 3.</p>
      <div className="cartao">
        <strong>Aparelhos cadastrados</strong>
        <ul className="lista">
          {rows.map((r, i) => (
            <li key={i}><span>{r.aparelho}</span><span className="suave">desde {r.desde}</span></li>
          ))}
        </ul>
      </div>
      <form action="/api/auth/logout" method="post">
        <button className="secundario" type="submit">Sair</button>
      </form>
    </main>
  );
}
