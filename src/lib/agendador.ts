// Verifica a cada 30 minutos se já passou da hora de buscar dados novos.
// O Meu Pluggy atualiza cada banco uma vez por dia, então basta sincronizar
// quando a última sincronização bem-sucedida tiver mais de 6 horas.
import { pool } from './db';
import { existeConfig } from './configuracoes';
import { sincronizar } from './sincronizar';

const g = globalThis as unknown as { __agendador?: NodeJS.Timeout };

async function verificar() {
  try {
    if (!(await existeConfig('pluggy_client_secret'))) return;
    const { rows } = await pool.query(
      `SELECT (SELECT count(*) FROM itens WHERE ativo)::int AS itens,
              (SELECT max(fim) FROM sincronizacoes WHERE ok) AS ultima,
              extract(hour FROM now() AT TIME ZONE 'America/Sao_Paulo')::int AS hora`,
    );
    const { itens, ultima, hora } = rows[0];
    if (!itens || hora < 6) return;
    if (ultima && Date.now() - new Date(ultima).getTime() < 6 * 3600 * 1000) return;
    await sincronizar('agendada');
  } catch (e) {
    console.error('[agendador]', (e as Error).message);
  }
}

export function iniciarAgendador() {
  if (g.__agendador) return;
  setTimeout(verificar, 60 * 1000);
  g.__agendador = setInterval(verificar, 30 * 60 * 1000);
}
