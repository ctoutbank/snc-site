import Link from "next/link";

const botao = {
  fontFamily: "var(--font-mono), monospace", fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase',
  padding: '14px 22px', textDecoration: 'none', border: '1px solid #D4A843',
} as const;

export default function RelatorioForaDoSite() {
  return (
    <main style={{ minHeight: '100vh', background: '#0A1628', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ maxWidth: 560 }}>
        <img src="/snc-shield.png" alt="SNC" style={{ height: 48, width: 'auto', marginBottom: 28 }} />
        <h1 style={{ fontFamily: 'var(--font-caslon), serif', fontSize: 30, lineHeight: 1.25, fontWeight: 400, margin: '0 0 16px' }}>Este relatório não abre neste endereço</h1>
        <p style={{ fontSize: 16, lineHeight: 1.65, color: '#cfd6df', margin: '0 0 12px' }}>
          Os relatórios emitidos pelo SNC abrem no portal, pelo link que acompanha cada documento. Aqui no site ficam apenas os exemplos.
        </p>
        <p style={{ fontSize: 16, lineHeight: 1.65, color: '#cfd6df', margin: '0 0 32px' }}>
          Se você recebeu este link, peça um novo a quem enviou. Se a consulta é sua, entre no portal com o seu login e consulte por lá.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <a href="https://app.consolle.one/portal" style={{ ...botao, background: '#D4A843', color: '#0A1628' }}>Abrir o portal</a>
          <Link href="/relatorio/snc/exemplo" style={{ ...botao, color: '#D4A843' }}>Ver um exemplo</Link>
        </div>
      </div>
    </main>
  );
}
