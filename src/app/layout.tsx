import type { Metadata } from 'next';
import { Libre_Caslon_Text, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const libreCaslon = Libre_Caslon_Text({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-caslon',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'SNC — Sistema Nacional de Conformidade',
    template: '%s · SNC',
  },
  description:
    'Infraestrutura de dados e conformidade no Brasil. 253 datasets integrados em uma camada operacional de apoio à decisão.',
  keywords: [
    'conformidade', 'compliance', 'KYC', 'antifraude', 'due diligence',
    'dados financeiros', 'SCR', 'BACEN',
    'LGPD', 'PEP', 'score de crédito', 'datasets', 'API',
  ],
  icons: {
    icon: [
      { url: '/favicon-snc.png', type: 'image/png', sizes: '192x192' },
    ],
    shortcut: '/favicon-snc.png',
    apple: '/favicon-snc.png',
  },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'SNC — Sistema Nacional de Conformidade',
    title: 'SNC — Sistema Nacional de Conformidade',
    description: '253 datasets integrados em uma única camada operacional.',
    images: [{ url: '/snc-shield.png', width: 512, height: 512, alt: 'SNC' }],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body
        className={`${libreCaslon.variable} ${inter.variable} ${jetbrainsMono.variable}`}
        style={{
          fontFamily: 'var(--font-inter), system-ui, sans-serif',
          background: '#F4EFE4',
          color: '#0F1A24',
          WebkitFontSmoothing: 'antialiased',
          overflowX: 'hidden',
          margin: 0,
          padding: 0,
        }}
      >
        {children}
      </body>
    </html>
  );
}
