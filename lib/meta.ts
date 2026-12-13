import type { Metadata } from 'next';
import { SITE } from './site';

const image = { url: '/og.png', width: 1200, height: 630, alt: 'Kradexo' };

// Har page ka title, description, canonical aur social preview ek jagah se.
export function pageMeta(title: string, description: string, path: string): Metadata {
  const full = path === '/' ? title : `${title} - Kradexo`;
  return {
    title: path === '/' ? { absolute: full } : title,
    description,
    alternates: { canonical: path },
    openGraph: { siteName: 'Kradexo', type: 'website', title: full, description, url: path, images: [image] },
    twitter: { card: 'summary_large_image', title: full, description, images: [image.url] },
  };
}

export const HOME_META = pageMeta(`Kradexo - ${SITE.tagline}`, SITE.description, '/');
