-- Autenticação de um único usuário por passkey (biometria do aparelho)
CREATE TABLE IF NOT EXISTS credenciais (
  id            TEXT PRIMARY KEY,           -- id da credencial WebAuthn (base64url)
  chave_publica BYTEA NOT NULL,
  contador      BIGINT NOT NULL DEFAULT 0,
  transportes   TEXT,                       -- lista separada por vírgula
  aparelho      TEXT NOT NULL,              -- nome dado pelo usuário (ex.: iPhone)
  criada_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
  usada_em      TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS sessoes (
  id_hash     TEXT PRIMARY KEY,             -- sha256 do identificador guardado no cookie
  credencial  TEXT REFERENCES credenciais(id) ON DELETE CASCADE,
  criada_em   TIMESTAMPTZ NOT NULL DEFAULT now(),
  expira_em   TIMESTAMPTZ NOT NULL,
  agente      TEXT
);

CREATE TABLE IF NOT EXISTS codigos_cadastro (
  codigo_hash TEXT PRIMARY KEY,
  expira_em   TIMESTAMPTZ NOT NULL,
  usado_em    TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS tentativas_cadastro (
  id        BIGSERIAL PRIMARY KEY,
  em        TIMESTAMPTZ NOT NULL DEFAULT now(),
  sucesso   BOOLEAN NOT NULL
);

CREATE TABLE IF NOT EXISTS desafios (
  id         TEXT PRIMARY KEY,
  desafio    TEXT NOT NULL,
  tipo       TEXT NOT NULL CHECK (tipo IN ('cadastro','login')),
  expira_em  TIMESTAMPTZ NOT NULL
);
