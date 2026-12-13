import type { Metadata } from 'next';
import './globals.css';
import { Header, Footer } from '@/components/Layout';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `Kradexo - ${SITE.tagline}`, template: '%s - Kradexo' },
  description: SITE.description,
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const ld = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Kradexo', url: SITE.url, logo: SITE.url + '/favicon.svg', email: SITE.email,
    sameAs: Object.values(SITE.social).filter(Boolean) };
  return (
    <html lang="en"><body>
      <Header /><main>{children}</main><Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </body></html>
  );
}
