/**
 * relatorio.ts — Tipos, protocolo e títulos dos relatórios SNC
 *
 * O site só abre os relatórios de exemplo, do catálogo em relatorio-exemplos.ts.
 */

export type DatasetTipo =
  | "snc-autoscore"
  | "vip-car"
  | "veiculo"
  | "proprietario"
  | "credito"
  | "leilao"
  | "renajud"
  | "gravame"
  | "debitos"
  | "estadual"
  | "renainf"
  | "historico-km"
  | "crlve"
  | "csv-completa"
  | "analitico-veicular"
  | "agregados-basica"
  | "agregados-propria"
  | "agregados-chassi"
  | "veicular-agrupados";

export interface RelatorioPayload {
  dataset: DatasetTipo;
  /** Documento consultado (placa, CPF, etc.) */
  documento: string;
  /** Label do documento (ex: "PLACA", "CPF") */
  documentoLabel: string;
  /** Timestamp ISO da consulta */
  emitidoEm: string;
  /** Dados do resultado (tipagem livre por dataset) */
  resultado: Record<string, unknown>;
}

// ─── Geração de ID curto ──────────────────────────────────────────────────────

/**
 * Gera um ID único de 8 caracteres hexadecimais para o protocolo.
 * Baseado em timestamp + dados, sem dependência de crypto server-side.
 */
export function gerarRelatorioId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
  return (ts + rand).slice(-8).padStart(8, "0");
}

// ─── Geração do protocolo formatado ──────────────────────────────────────────

/**
 * Retorna o protocolo no formato "2026.MMDD-XXXXXXXX"
 */
export function gerarProtocolo(id: string, data?: Date): string {
  const d = data ?? new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const ano = d.getFullYear();
  return `${ano}.${mm}${dd}-${id}`;
}

// ─── Geração de SHA-256 ──────────────────────────────────────────────────────

/**
 * Gera hash SHA-256 real do payload para integridade documental.
 * Input: JSON.stringify(resultado) + emitidoEm
 * Compatível com Web Crypto API (browser/Edge Runtime) e Node.js crypto.
 */
export async function gerarSha256(resultado: Record<string, unknown>, emitidoEm: string): Promise<string> {
  const input = JSON.stringify(resultado) + emitidoEm;
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ─── Endereço do relatório ────────────────────────────────────────────────────

/** Placas e chassi fictícios dos botões de exemplo. */
const EXEMPLOS_SEM_RESTRICAO = ["XXX0000", "SNC2026", "9BWZZZ377VT000000"];
const EXEMPLOS_COM_RESTRICAO = ["XXX1111", "SNC1990"];
/** Produtos sem exemplo próprio abrem o exemplo geral, o do AutoScore. */
const SEM_EXEMPLO_PROPRIO: DatasetTipo[] = ["snc-autoscore", "veiculo", "credito"];

/** Documento de exemplo abre o relatório de exemplo; qualquer outro, a página que leva ao portal. */
export function urlRelatorio(dataset: DatasetTipo, documento: string): string {
  const doc = documento.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const comRestricao = EXEMPLOS_COM_RESTRICAO.includes(doc);
  if (!comRestricao && !EXEMPLOS_SEM_RESTRICAO.includes(doc)) return "/relatorio/snc/no-portal";
  if (SEM_EXEMPLO_PROPRIO.includes(dataset)) return "/relatorio/snc/exemplo";
  return `/relatorio/snc/exemplo-${dataset}${comRestricao ? "-restricao" : ""}`;
}

// ─── Labels e metadados por dataset ──────────────────────────────────────────

const baseMeta: Record<
  string,
  { titulo: string; subtitulo: string; fonte: string; cor: string }
> = {
  "snc-autoscore": {
    titulo: "SNC AutoScore",
    subtitulo: "Relatório veicular completo com BIN cadastral, proprietário atual, histórico de proprietários, restrições judiciais, gravames CNJ, registros de roubo e furto, débitos DETRAN (IPVA, multas e licenciamento), débitos federais, infrações RENAINF, histórico de quilometragem, detecção de fraude em hodômetro, registros de leilão com score de risco A–E, indício de sinistro, alertas de recall e precificação FIPE.",
    fonte: "SNC / B3 / SENATRAN / DETRAN / CNJ",
    cor: "#D4A843",
  },
  "vip-car": {
    titulo: "Relatório Veicular Completo",
    subtitulo: "Identificação, proprietário atual, dados técnicos (motor, potência, cilindrada, carroceria), histórico de roubo/furto, indício de sinistro, infrações de trânsito (RENAINF), precificação FIPE com chassi e documento oficial SENATRAN/DENATRAN.",
    fonte: "DENATRAN / SENATRAN",
    cor: "#7B5EA7",
  },
  veiculo: {
    titulo: "Placa FIPE + Chassi",
    subtitulo: "Dados técnicos do veículo, tabela FIPE e chassi.",
    fonte: "DENATRAN / SENATRAN",
    cor: "#B8914A",
  },
  proprietario: {
    titulo: "Proprietário Atual",
    subtitulo: "Identificação do proprietário atual pela placa.",
    fonte: "DENATRAN / SENATRAN",
    cor: "#4A8AB8",
  },
  credito: {
    titulo: "SCR Bacen + Score de Risco",
    subtitulo: "Exposição financeira no Banco Central e score de risco.",
    fonte: "DENATRAN / SENATRAN",
    cor: "#2BA84A",
  },
  leilao: {
    titulo: "Leilão Veicular + Score",
    subtitulo: "Score de risco (pontuação A–E, aceitação, % sobre FIPE, vistoria), indício de sinistro, dados do veículo (marca/modelo, chassi, RENAVAM, cor, motor, câmbio, carroceria, categoria, quilometragem, eixos), histórico de leilões (data, leiloeiro, lote, comitente, pátio, condições e situação do chassi) and checklist de avarias.",
    fonte: "DENATRAN / SENATRAN",
    cor: "#D4A843",
  },
  renajud: {
    titulo: "Restrições RENAJUD",
    subtitulo: "Identificação de restrições judiciais ativas registradas no sistema RENAJUD (órgão judicial, tribunal, número do processo e restrições).",
    fonte: "SENATRAN / CNJ",
    cor: "#5a6a7a",
  },
  gravame: {
    titulo: "Restrições de Gravame",
    subtitulo: "Consulta de gravame e restrição financeira de veículos, identificando agente financeiro, data de inclusão, número do contrato e situação.",
    fonte: "SENATRAN / B3",
    cor: "#D4A843",
  },
  debitos: {
    titulo: "Extrato de Débitos",
    subtitulo: "Consulta consolidada de débitos de veículos (IPVA, licenciamento, multas e restrições financeiras/administrativas ativas).",
    fonte: "DENATRAN / DETRAN",
    cor: "#D4A843",
  },
  estadual: {
    titulo: "Base Estadual Detran",
    subtitulo: "Dados cadastrais primários, restrições ativas (gravames judiciais e administrativos) e débitos locais diretamente da base do DETRAN do estado de registro do veículo (IPVA, licenciamento, multas estaduais).",
    fonte: "DETRAN Estadual",
    cor: "#D4A843",
  },
  renainf: {
    titulo: "Multas Renainf",
    subtitulo: "Consulta nacional de multas de trânsito registradas no Registro Nacional de Infrações de Trânsito (RENAINF).",
    fonte: "SENATRAN / RENAINF",
    cor: "#D4A843",
  },
  "historico-km": {
    titulo: "Histórico de Quilometragem",
    subtitulo: "Rastreamento da quilometragem registrada ao longo da vida útil do veículo, identificando inconsistências e possível adulteração de odômetro.",
    fonte: "DENATRAN / DETRAN / Seguradoras",
    cor: "#D4A843",
  },
  crlve: {
    titulo: "Emissão de CRLV-e",
    subtitulo: "Emissão e visualização do Certificado de Registro e Licenciamento de Veículo Digital oficial em formato PDF.",
    fonte: "SENATRAN / DETRAN",
    cor: "#2BA84A",
  },
  "csv-completa": {
    titulo: "CSV Completa",
    subtitulo: "Consulta veicular unificada: RENAINF (multas nacionais), RENAJUD (restrições judiciais), BIN (bloqueios administrativos) e dados do proprietário em uma única chamada.",
    fonte: "SENATRAN / RENAINF / RENAJUD / BIN",
    cor: "#D4A843",
  },
  "analitico-veicular": {
    titulo: "Analítico Veicular",
    subtitulo: "Super-consulta consolidada: FIPE, proprietário atual, histórico de quilometragem, restrições judiciais (RENAJUD), multas (RENAINF), roubo/furto e recall — tudo em uma única chamada.",
    fonte: "DENATRAN / SENATRAN / FIPE / CNJ",
    cor: "#7B5EA7",
  },
  "agregados-basica": {
    titulo: "Agregados Básica",
    subtitulo: "Ficha cadastral primária e identificadores estruturais de motor, chassi e renavam diretamente da base nacional.",
    fonte: "DENATRAN / SENATRAN",
    cor: "#D4A843",
  },
  "agregados-propria": {
    titulo: "Agregados Própria",
    subtitulo: "Ficha cadastral primária e identificadores estruturais de base proprietária em uma única consulta rápida.",
    fonte: "DENATRAN / SENATRAN",
    cor: "#D4A843",
  },
  "agregados-chassi": {
    titulo: "Decodificador de Chassi",
    subtitulo: "Decodificação do chassi com dados cadastrais completos: marca, modelo, ano, placa vinculada, renavam, motor, dados técnicos (espécie, tipo, carroceria, potência, cilindrada) e procedência.",
    fonte: "DENATRAN / SENATRAN",
    cor: "#D4A843",
  },
  "veicular-agrupados": {
    titulo: "Veicular Agrupados",
    subtitulo: "Consulta veicular completa com dados agrupados: ficha cadastral, agregados/chassi, proprietário atual e tabela FIPE — tudo em uma única busca.",
    fonte: "DENATRAN / SENATRAN / FIPE",
    cor: "#D4A843",
  },
};

export const DATASET_META = baseMeta as Record<
  DatasetTipo,
  { titulo: string; subtitulo: string; fonte: string; cor: string }
>;
