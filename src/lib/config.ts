// Configuração lida das variáveis de ambiente do servidor.
export const config = {
  rpId: process.env.RP_ID ?? 'localhost',
  origin: process.env.APP_ORIGIN ?? 'http://localhost:3000',
  rpName: 'Controle Financeiro',
  diasSessao: 30,
};
export const COOKIE_SESSAO = 'cf_sessao';
export const COOKIE_DESAFIO = 'cf_desafio';
