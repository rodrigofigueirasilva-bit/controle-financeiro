#!/usr/bin/env bash
# Instalação inicial na VPS. Pode ser executado de novo sem efeitos colaterais.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  umask 077
  {
    echo "DOMINIO=financas.rodrigofigueira.com.br"
    echo "POSTGRES_PASSWORD=$(openssl rand -hex 24)"
  } > .env
  echo ".env criado com senha aleatória do banco"
fi

install -m 755 deploy/atualizar.sh /usr/local/bin/cf-atualizar
cat > /etc/systemd/system/cf-atualizar.service <<UNIT
[Unit]
Description=Atualiza o Controle Financeiro a partir do GitHub
After=docker.service network-online.target
[Service]
Type=oneshot
ExecStart=/usr/local/bin/cf-atualizar
UNIT
cat > /etc/systemd/system/cf-atualizar.timer <<UNIT
[Unit]
Description=Verifica atualizações do Controle Financeiro a cada 5 minutos
[Timer]
OnBootSec=2min
OnUnitActiveSec=5min
[Install]
WantedBy=timers.target
UNIT
systemctl daemon-reload
systemctl enable --now cf-atualizar.timer

docker compose up -d --build
docker compose ps
