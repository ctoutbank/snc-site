import type { Metadata } from 'next';
import { SiteNav } from '@/components/site-nav';
import { SiteFooter } from '@/components/site-footer';
import { DatasetsSection } from '@/components/datasets-section';

export const metadata: Metadata = {
  title: 'Datasets — Biblioteca integral · 253 datasets',
  description:
    '253 datasets integrados: SCR, Receita Federal, TSE, IBAMA e COAF. Disponíveis via API com foco em rastreabilidade e conformidade.',
};

export default function DatasetsPage() {
  return (
    <div className="snc-root">
      <SiteNav />
      <main>
        <DatasetsSection />
      </main>
      <SiteFooter />
    </div>
  );
}
