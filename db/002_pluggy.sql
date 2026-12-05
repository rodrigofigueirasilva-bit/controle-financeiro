-- Etapa 3: dados vindos do Meu Pluggy (somente leitura dos bancos).
CREATE TABLE configuracoes (
  chave TEXT PRIMARY KEY,
  valor TEXT NOT NULL,
  secreto BOOLEAN NOT NULL DEFAULT false,
  atualizada_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE itens (
  id TEXT PRIMARY KEY,
  apelido TEXT,
  instituicao TEXT,
  status TEXT,
  status_execucao TEXT,
  atualizado_banco_em TIMESTAMPTZ,
  consentimento_expira_em TIMESTAMPTZ,
  produtos TEXT,
  erro TEXT,
  sincronizado_em TIMESTAMPTZ,
  ativo BOOLEAN NOT NULL DEFAULT true,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE contas (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  tipo TEXT,
  subtipo TEXT,
  nome TEXT,
  numero TEXT,
  saldo NUMERIC(16,2),
  moeda TEXT,
  limite NUMERIC(16,2),
  limite_disponivel NUMERIC(16,2),
  vencimento_fatura DATE,
  fechamento_fatura DATE,
  dados JSONB,
  atualizada_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE transacoes (
  id TEXT PRIMARY KEY,
  conta_id TEXT NOT NULL REFERENCES contas(id) ON DELETE CASCADE,
  data DATE NOT NULL,
  descricao TEXT,
  valor NUMERIC(16,2) NOT NULL,
  tipo TEXT,
  status TEXT,
  categoria_pluggy TEXT,
  pagador_nome TEXT,
  pagador_documento TEXT,
  recebedor_nome TEXT,
  recebedor_documento TEXT,
  metodo TEXT,
  parcela_numero INT,
  parcelas_total INT,
  valor_total_compra NUMERIC(16,2),
  data_compra DATE,
  dados JSONB,
  importada_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX transacoes_conta_data ON transacoes (conta_id, data);

CREATE TABLE aplicacoes (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  nome TEXT,
  codigo TEXT,
  isin TEXT,
  tipo TEXT,
  subtipo TEXT,
  emissor TEXT,
  saldo NUMERIC(16,2),
  valor_aplicado NUMERIC(16,2),
  vencimento DATE,
  taxa NUMERIC(12,6),
  indexador TEXT,
  status TEXT,
  dados JSONB,
  atualizada_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE mov_aplicacoes (
  id TEXT PRIMARY KEY,
  aplicacao_id TEXT NOT NULL REFERENCES aplicacoes(id) ON DELETE CASCADE,
  data DATE,
  tipo TEXT,
  valor NUMERIC(16,2),
  quantidade NUMERIC(20,8),
  descricao TEXT,
  dados JSONB
);

CREATE TABLE emprestimos (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  nome TEXT,
  contrato TEXT,
  saldo_devedor NUMERIC(16,2),
  dados JSONB,
  atualizada_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Fotografia diária de saldos (contas, cartões, aplicações e empréstimos).
CREATE TABLE saldos_diarios (
  dia DATE NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('conta','aplicacao','emprestimo')),
  ref_id TEXT NOT NULL,
  valor NUMERIC(16,2),
  PRIMARY KEY (dia, tipo, ref_id)
);

CREATE TABLE sincronizacoes (
  id BIGSERIAL PRIMARY KEY,
  origem TEXT NOT NULL,
  inicio TIMESTAMPTZ NOT NULL DEFAULT now(),
  fim TIMESTAMPTZ,
  ok BOOLEAN,
  resumo JSONB,
  erro TEXT
);
