import { permanentRedirect } from "next/navigation";

// Endereço antigo mantido apenas para redirecionar links existentes.
export default function BuscaCreditoLegado() {
  permanentRedirect("/busca/exposicao-financeira");
}
