import type { Metadata } from 'next';
import './globals.css';
import Script from 'next/script';
import { Header, Footer } from '@/components/Layout';
import { SITE } from '@/lib/site';
import { Effects } from '@/components/Effects';

const THEME = "(function(){var d=document.documentElement,p;try{p=localStorage.getItem('kx-theme')}catch(e){}p=p==='light'||p==='dark'?p:'system';d.dataset.themePref=p;try{if(localStorage.getItem('kx-wide')==='1')d.dataset.wide='1'}catch(e){}d.dataset.theme=p!=='system'?p:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'})()";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `Kradexo - ${SITE.tagline}`, template: '%s - Kradexo' },
  description: SITE.description,
  manifest: '/manifest.webmanifest',
  icons: { icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/icon-192.png', type: 'image/png', sizes: '192x192' }, { url: '/favicon.svg', type: 'image/svg+xml' }], apple: '/apple-touch-icon.png' },
};

export const viewport = { themeColor: '#0a0f1c' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const ld = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Kradexo', url: SITE.url, logo: SITE.url + '/favicon.svg', email: SITE.email,
    sameAs: Object.values(SITE.social).filter(Boolean) };
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
        <link rel="stylesheet" href="/chrome.css" precedence="default" />
      </head>
      <body>
      <Header /><main>{children}</main><Footer />
      <Effects />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Script src="/header.js" strategy="afterInteractive" />
    </body></html>
  );
}
