-- Esquema de la base de datos de KADRE (usuarios, invitaciones, sesiones, conexión con GitHub).
-- Idempotente: se puede ejecutar varias veces (`npm run db:migrate`).

-- Usuarios que han entrado con GitHub. Solo datos públicos de GitHub: sin email.
CREATE TABLE IF NOT EXISTS users (
  id             BIGSERIAL PRIMARY KEY,
  github_id      BIGINT NOT NULL UNIQUE,
  login          TEXT NOT NULL,
  name           TEXT,
  avatar_url     TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at  TIMESTAMPTZ
);

-- Lista de invitaciones: logins de GitHub autorizados a publicar (siempre en minúsculas).
-- Los administradores (variable ADMIN_GITHUB_LOGINS) no necesitan invitación.
CREATE TABLE IF NOT EXISTS invites (
  login       TEXT PRIMARY KEY CHECK (login = lower(login)),
  note        TEXT,
  created_by  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Sesiones en el servidor: la cookie lleva un valor aleatorio y aquí se guarda solo su hash.
-- Borrar la fila cierra la sesión al momento (por ejemplo, al quitar una invitación).
CREATE TABLE IF NOT EXISTS sessions (
  id_hash     TEXT PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);

-- Tokens de la GitHub App de cada usuario, cifrados (AES-256-GCM, clave en TOKEN_ENCRYPTION_KEY).
-- Nunca llegan al navegador.
CREATE TABLE IF NOT EXISTS github_tokens (
  user_id             BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  access_token_enc    TEXT NOT NULL,
  access_expires_at   TIMESTAMPTZ,
  refresh_token_enc   TEXT,
  refresh_expires_at  TIMESTAMPTZ,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Fase 8.3: plataforma de despliegue preferida (la elige cada usuario en «Conexiones»).
ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_platform TEXT
  CHECK (preferred_platform IN ('github-pages', 'vercel', 'netlify', 'cloudflare', 'node-server'));

-- Fase 8.4: repositorios creados con «Publicar en GitHub». La subida final (que reescribe la
-- rama con force) solo se permite en un repositorio creado por esta misma publicación.
CREATE TABLE IF NOT EXISTS publications (
  id              BIGSERIAL PRIMARY KEY,
  user_id         BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  owner           TEXT NOT NULL,
  repo            TEXT NOT NULL,
  default_branch  TEXT NOT NULL,
  html_url        TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'done')),
  commit_sha      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at     TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS publications_user_id_idx ON publications(user_id);
