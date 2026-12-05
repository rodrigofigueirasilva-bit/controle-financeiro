// Ao iniciar o servidor, liga o agendador da sincronização diária.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.SINCRONIZAR_AUTOMATICO !== '0') {
    const { iniciarAgendador } = await import('./lib/agendador');
    iniciarAgendador();
  }
}
