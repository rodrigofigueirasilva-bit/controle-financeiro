#!/usr/bin/env bash
# Gera um código de cadastro de aparelho (30 minutos, uso único).
cd /opt/controle-financeiro && docker compose exec -T app node scripts/novo-codigo.mjs
