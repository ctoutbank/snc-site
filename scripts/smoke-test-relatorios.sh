#!/bin/sh
# Confere a página de relatório do site: abre somente os exemplos, sempre
# marcados como exemplo. Relatório emitido abre no portal (app.consolle.one).
#
# Uso: ./scripts/smoke-test-relatorios.sh https://snc.consolle.one
BASE="${1:-http://localhost:3000}"
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
FALHAS=0
TOTAL=0

confere() { # descrição, esperado, recebido
  TOTAL=$((TOTAL + 1))
  if [ "$2" = "$3" ]; then echo "  ok     $1"; else echo "  FALHA  $1: esperado $2, veio $3"; FALHAS=$((FALHAS + 1)); fi
}

abre() { curl -sL -m 30 -o "$TMP/pagina" -w '%{http_code}' "$BASE$1"; } # devolve o código e guarda a página
tem() { if grep -qi "$1" "$TMP/pagina"; then echo sim; else echo nao; fi; }
mostra() { if sed 's/<script[^>]*>[^<]*<\/script>//g' "$TMP/pagina" | grep -qi "$1"; then echo sim; else echo nao; fi; } # só o que o visitante lê

confere_exemplo() { # endereço
  confere "$1 abre" 200 "$(abre "$1")"
  confere "$1 avisa que os dados são fictícios" sim "$(tem 'dados fictícios')"
  confere "$1 não se diz oficial nem autenticado" nao "$(tem 'Relatório oficial de consulta\|Digital · Autenticada')"
  confere "$1 não mostra a data de hoje como data da consulta" nao "$(tem "$(date +%d/%m/%Y)")"
}

echo "Relatórios de exemplo em $BASE"
confere_exemplo /relatorio/snc/exemplo
for DATASET in $(grep -rhoE 'urlRelatorio\("[a-z-]+", (placa|chassi)(Simulad[ao]|Sim|Mock)\)' "$RAIZ/src/components" | cut -d'"' -f2 | sort -u); do
  confere_exemplo "/relatorio/snc/exemplo-$DATASET"
  # Botões com dois cenários: "clean" e "restricted".
  if grep -rlE "urlRelatorio\(\"$DATASET\"" "$RAIZ/src/components" | xargs grep -q '"restricted"'; then
    confere_exemplo "/relatorio/snc/exemplo-$DATASET-restricao"
  fi
done
confere "todos os botões de exemplo foram conferidos" sim "$([ "$TOTAL" -ge 80 ] && echo sim || echo "nao ($TOTAL)")"
for ARQ in snc2026 snc1990; do confere_exemplo "/exemplos/auto-score-relatorio-$ARQ.html"; done

echo "Endereços montados pelos botões"
for URL in $(node --input-type=module -e "
  const { urlRelatorio, DATASET_META } = await import('$RAIZ/src/lib/relatorio.ts');
  const documentos = ['XXX-0000', 'XXX-1111', 'SNC2026', 'SNC1990'];
  console.log([...new Set(Object.keys(DATASET_META).flatMap((d) => documentos.map((doc) => urlRelatorio(d, doc))))].join('\\n'));
"); do confere "$URL abre" 200 "$(abre "$URL")"; done

echo "Fora dos exemplos"
confere "endereço fora do catálogo responde 404" 404 "$(abre "/relatorio/snc/AB12CD34?d=FORADOCATALOGO")"
confere "a página indica o portal" sim "$(tem 'app.consolle.one/portal')"
confere "a página orienta quem fez a consulta" sim "$(tem 'Se a consulta é sua')"
confere "o texto do endereço não aparece na página" nao "$(mostra FORADOCATALOGO)"
abre "/relatorio/snc/exemplo-gravame?d=FORADOCATALOGO" > /dev/null
confere "o texto do endereço não muda o exemplo" nao "$(mostra FORADOCATALOGO)"

echo "$((TOTAL - FALHAS)) de $TOTAL certos"
[ "$FALHAS" -eq 0 ]
