#!/usr/bin/env bash
# Busca a versão aprovada no GitHub e, se houver novidade, reconstrói e reinicia o app.
set -euo pipefail
cd /opt/controle-financeiro
git fetch -q origin main
if [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then
  git reset -q --hard origin/main
  docker compose up -d --build
  docker image prune -f >/dev/null
  echo "atualizado para $(git log --oneline -1)"
fi
