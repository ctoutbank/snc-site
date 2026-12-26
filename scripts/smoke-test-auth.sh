#!/usr/bin/env bash
# Smoke test do snc.consolle.one (só leitura): site no ar e login levando ao sistema.
#
# Modelo atual (desde 91fce7c): o snc-site NÃO faz proxy para o sistema. Ele serve só o site institucional e
# REDIRECIONA /auth/* e /login para o login do sistema em app.consolle.one/portal/login (next.config.ts).
#
# Confere:
#   1. a home do site responde 200 e o JS dela carrega do próprio site (sem desvio pelo middleware);
#   2. /auth/sign-in e /login terminam no login do sistema com 200;
#   3. todos os arquivos JS do login do sistema respondem 200 (sem eles o formulário não aparece).
# Sai com 0 só se tudo passar; senão, 1 com a lista do que falhou.
#
# Uso: ./scripts/smoke-test-auth.sh [https://snc.consolle.one]
set -uo pipefail

BASE="${1:-https://snc.consolle.one}"
LOGIN="${LOGIN_SISTEMA:-https://app.consolle.one/portal/login}"
ORIGEM_LOGIN=$(echo "$LOGIN" | grep -oE '^https?://[^/]+')
FALHAS=()

ok()    { echo "  ✓ $1"; }
falha() { echo "  ✗ $1"; FALHAS+=("$1"); }

echo "🔍 Smoke test em: $BASE (login do sistema: $LOGIN)"

# 1. Home do site e o JS dela
HOME_HTML=$(curl -sf --max-time 25 "$BASE/") && ok "home / respondeu 200" || falha "home / não respondeu 2xx"
LOCAL_CHUNK=$(echo "${HOME_HTML:-}" | grep -oE '/_next/static/chunks/[^"\\]+\.js' | head -1)
if [ -n "$LOCAL_CHUNK" ]; then
  HTTP_LOCAL=$(curl -so /dev/null -w "%{http_code}" --max-time 25 -H "Referer: $BASE/" "$BASE$LOCAL_CHUNK")
  [ "$HTTP_LOCAL" = "200" ] && ok "JS da home carrega do próprio site (200)" || falha "JS da home $LOCAL_CHUNK respondeu $HTTP_LOCAL (esperado 200, sem desvio)"
else
  falha "HTML da home sem referência a /_next/static/chunks"
fi

# 2. Rotas de login levam ao sistema
for rota in /auth/sign-in /login; do
  RES=$(curl -s -o /dev/null -L --max-time 25 -w "%{http_code} %{url_effective}" "$BASE$rota")
  CODIGO=${RES%% *}; FINAL=${RES#* }
  if [ "$CODIGO" = "200" ] && [ "$FINAL" = "$LOGIN" ]; then
    ok "$rota → $LOGIN (200)"
  else
    falha "$rota terminou em $FINAL com $CODIGO (esperado $LOGIN com 200)"
  fi
done

# 3. JS do login do sistema
LOGIN_HTML=$(curl -sfL --max-time 25 "$LOGIN") || falha "login do sistema não respondeu 2xx"
CHUNKS=$(echo "${LOGIN_HTML:-}" | grep -oE 'src="[^"]*/_next/static/[^"]+"' | sed 's/^src="//;s/"$//' | grep -E '\.js(\?|$)' | sort -u)
if [ -z "$CHUNKS" ]; then
  falha "HTML do login do sistema sem arquivos JS do Next"
else
  TOTAL=0; BONS=0
  while read -r c; do
    [ -z "$c" ] && continue
    TOTAL=$((TOTAL + 1))
    case "$c" in http*) URL="$c" ;; *) URL="$ORIGEM_LOGIN$c" ;; esac
    S=$(curl -so /dev/null -w "%{http_code}" --max-time 15 "$URL")
    if [ "$S" = "200" ]; then BONS=$((BONS + 1)); else falha "JS do login $c respondeu $S"; fi
  done <<< "$CHUNKS"
  [ "$BONS" = "$TOTAL" ] && ok "login do sistema: $BONS de $TOTAL arquivos JS com 200"
fi

if [ ${#FALHAS[@]} -gt 0 ]; then
  echo "❌ Smoke test falhou (${#FALHAS[@]}):"
  printf '   - %s\n' "${FALHAS[@]}"
  exit 1
fi
echo "✅ Smoke test passou"
