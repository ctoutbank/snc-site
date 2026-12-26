/** Aviso que acompanha todo relatório de exemplo, na tela e no PDF. */
export function FaixaExemplo() {
  return (
    <div role="note" style={{
      background: '#D4A843', color: '#0A1628', padding: '12px 24px',
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '4px 14px',
      fontSize: 13, lineHeight: 1.5, textAlign: 'center',
    }}>
      <strong style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Exemplo · dados fictícios</strong>
      <span>Demonstração, sem validade como documento.</span>
    </div>
  );
}
