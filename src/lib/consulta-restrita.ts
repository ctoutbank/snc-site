import { NextResponse } from "next/server";

/** Placas fictícias dos botões de exemplo do AutoScore: têm resposta fixa, sem consulta. */
const PLACAS_DE_EXEMPLO = ["XXX0000", "SNC2026", "SNC1990"];

/**
 * Consulta em base externa só acontece no portal, com login (app.consolle.one).
 * Toda rota de /api/apibrasil/* começa por aqui: devolve a resposta de acesso
 * restrito ou, para placa de exemplo, null (pode seguir).
 *
 * Rota nova em /api/apibrasil/* começa do mesmo jeito; quem confere é
 * scripts/smoke-test-consultas.sh.
 */
export function consultaRestrita(placa = ""): NextResponse | null {
  if (PLACAS_DE_EXEMPLO.includes(placa)) return null;
  return NextResponse.json(
    { error: "Consulta disponível somente no portal, com login: app.consolle.one" },
    { status: 403, headers: { "Cache-Control": "no-store" } }
  );
}
