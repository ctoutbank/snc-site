#!/bin/sh
# Confere que as consultas de /api/apibrasil/* ficam restritas ao portal, com
# login em app.consolle.one, e que os exemplos do AutoScore continuam abrindo.
# Não faz nenhuma consulta paga: só chama sem parâmetro ou com placa de exemplo.
#
# Uso: ./scripts/smoke-test-consultas.sh https://snc.consolle.one
BASE="${1:-http://localhost:3000}"
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
FALHAS=0
TOTAL=0

codigo() { curl -s -o /dev/null -m 20 -w '%{http_code}' "$@"; }

confere() { # descrição, esperado, recebido
  TOTAL=$((TOTAL + 1))
  if [ "$2" = "$3" ]; then echo "  ok     $1 ($3)"; else echo "  FALHA  $1: esperado $2, veio $3"; FALHAS=$((FALHAS + 1)); fi
}

echo "Consultas restritas em $BASE"
for ARQ in $(cd "$RAIZ/src/app" && find api/apibrasil -name route.ts | sort); do
  ROTA="/$(echo "$ARQ" | sed -e 's#/route\.ts$##' -e 's#\[[^]]*\]#0#g')"
  if grep -q 'export async function POST' "$RAIZ/src/app/$ARQ"; then
    R=$(codigo -X POST -H 'Content-Type: application/json' -d '{}' "$BASE$ROTA")
  else
    R=$(codigo "$BASE$ROTA")
  fi
  confere "$ROTA" 403 "$R"
  [ "$ROTA" = "/api/apibrasil/snc-autoscore" ] && SEM_PLACA="$R"
done

# Só tenta uma placa fora dos exemplos se a rota já estiver restrita.
if [ "$SEM_PLACA" = "403" ]; then
  confere "/api/apibrasil/snc-autoscore com placa fora dos exemplos" 403 "$(codigo "$BASE/api/apibrasil/snc-autoscore?placa=AAA0A00")"
fi

echo "Exemplos do AutoScore"
for PLACA in SNC2026 SNC1990; do
  R=$(curl -s -m 20 "$BASE/api/apibrasil/snc-autoscore?placa=$PLACA" | grep -c "\"placa\":\"$PLACA\"")
  confere "exemplo $PLACA abre" 1 "$R"
done

echo "$((TOTAL - FALHAS)) de $TOTAL certos"
[ "$FALHAS" -eq 0 ]
