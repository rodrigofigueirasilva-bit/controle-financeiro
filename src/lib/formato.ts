const brlFmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const brl = (v: unknown) => (v === null || v === undefined || v === '' ? '—' : brlFmt.format(Number(v)));
export const dataHora = (v: unknown) =>
  v ? new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(String(v))) : 'nunca';
export const data = (v: unknown) =>
  v ? new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(String(v))) : '—';

const STATUS: Record<string, string> = {
  UPDATED: 'atualizado',
  UPDATING: 'atualizando',
  OUTDATED: 'desatualizado',
  LOGIN_ERROR: 'erro de acesso',
  WAITING_USER_INPUT: 'aguarda você',
  WAITING_USER_ACTION: 'aguarda você',
  MERGING: 'atualizando',
};
export const statusItem = (s: unknown) => (s ? STATUS[String(s)] ?? String(s).toLowerCase() : 'não sincronizada');
