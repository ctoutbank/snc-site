/**
 * relatorio-exemplos.ts — Os únicos relatórios que o site abre
 *
 * /relatorio/snc/exemplo-<dataset>            cenário sem restrição
 * /relatorio/snc/exemplo-<dataset>-restricao  cenário com restrição
 *
 * Os dados são fictícios e fixos: nada do que vem no endereço entra na página.
 * Relatório emitido abre no portal (app.consolle.one), pelo link do documento.
 * Quem confere é scripts/smoke-test-relatorios.sh.
 */
import type { DatasetTipo, RelatorioPayload } from "@/lib/relatorio";
import {
  AGREGADOS_CHASSI_MOCK, AGREGADOS_MOCK, ANALITICO_VEICULAR_MOCK_CLEAN, ANALITICO_VEICULAR_MOCK_RESTRICTED,
  CRLV_MOCK_CLEAN, CRLV_MOCK_RESTRICTED, CSV_COMPLETA_MOCK_CLEAN, CSV_COMPLETA_MOCK_RESTRICTED,
  DEBITOS_V4_MOCK_CLEAN, DEBITOS_V4_MOCK_RESTRICTED, ESTADUAL_MOCK_CLEAN, ESTADUAL_MOCK_RESTRICTED,
  GRAVAME_MOCK_CLEAN, GRAVAME_MOCK_RESTRICTED, HISTORICO_KM_MOCK_CLEAN, HISTORICO_KM_MOCK_RESTRICTED,
  LEILAO_MOCK_CLEAN, LEILAO_MOCK_RESTRICTED, PROPRIETARIO_MOCK_CLEAN, PROPRIETARIO_MOCK_RESTRICTED,
  RENAINF_MOCK_CLEAN, RENAINF_MOCK_RESTRICTED, RENAJUD_MOCK_CLEAN, RENAJUD_MOCK_RESTRICTED,
  VEICULAR_AGRUPADOS_MOCK, VIP_CAR_MOCK_CLEAN, VIP_CAR_MOCK_RESTRICTED,
} from "@/lib/mocks";

interface Exemplo {
  limpo: object;
  comRestricao?: object;
  documento?: string;
  documentoLabel?: string;
}

const EXEMPLOS: Partial<Record<DatasetTipo, Exemplo>> = {
  "vip-car": { limpo: VIP_CAR_MOCK_CLEAN, comRestricao: VIP_CAR_MOCK_RESTRICTED },
  proprietario: { limpo: PROPRIETARIO_MOCK_CLEAN, comRestricao: PROPRIETARIO_MOCK_RESTRICTED },
  leilao: { limpo: LEILAO_MOCK_CLEAN, comRestricao: LEILAO_MOCK_RESTRICTED },
  renajud: { limpo: RENAJUD_MOCK_CLEAN, comRestricao: RENAJUD_MOCK_RESTRICTED },
  gravame: { limpo: GRAVAME_MOCK_CLEAN, comRestricao: GRAVAME_MOCK_RESTRICTED },
  debitos: { limpo: DEBITOS_V4_MOCK_CLEAN, comRestricao: DEBITOS_V4_MOCK_RESTRICTED },
  estadual: { limpo: ESTADUAL_MOCK_CLEAN, comRestricao: ESTADUAL_MOCK_RESTRICTED },
  renainf: { limpo: RENAINF_MOCK_CLEAN.data, comRestricao: RENAINF_MOCK_RESTRICTED.data },
  "historico-km": { limpo: HISTORICO_KM_MOCK_CLEAN, comRestricao: HISTORICO_KM_MOCK_RESTRICTED },
  crlve: { limpo: CRLV_MOCK_CLEAN.data, comRestricao: CRLV_MOCK_RESTRICTED.data },
  "csv-completa": { limpo: CSV_COMPLETA_MOCK_CLEAN.data, comRestricao: CSV_COMPLETA_MOCK_RESTRICTED.data },
  "analitico-veicular": { limpo: ANALITICO_VEICULAR_MOCK_CLEAN, comRestricao: ANALITICO_VEICULAR_MOCK_RESTRICTED },
  "agregados-basica": { limpo: AGREGADOS_MOCK },
  "agregados-propria": { limpo: AGREGADOS_MOCK },
  "agregados-chassi": { limpo: AGREGADOS_CHASSI_MOCK, documento: "9BWZZZ377VT000000", documentoLabel: "CHASSI" },
  "veicular-agrupados": { limpo: VEICULAR_AGRUPADOS_MOCK },
};

export function relatorioDeExemplo(id: string): RelatorioPayload | null {
  const [, dataset = "", restricao] = id.match(/^exemplo-(.+?)(-restricao)?$/) ?? [];
  if (!Object.hasOwn(EXEMPLOS, dataset)) return null;
  const exemplo = EXEMPLOS[dataset as DatasetTipo]!;
  // Produto com um cenário só abre o mesmo exemplo nos dois endereços.
  const comRestricao = restricao ? exemplo.comRestricao : undefined;
  return {
    dataset: dataset as DatasetTipo,
    documento: exemplo.documento ?? (comRestricao ? "XXX-1111" : "XXX-0000"),
    documentoLabel: exemplo.documentoLabel ?? "PLACA",
    emitidoEm: "2026-05-05T12:00:00.000Z",
    resultado: (comRestricao ?? exemplo.limpo) as Record<string, unknown>,
  };
}
