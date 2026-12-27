import type { NavPage } from '../types';

export const SITE_URL = 'https://abdullah-humeid-recitations.vercel.app';
export const OG_IMAGE_URL = `${SITE_URL}/images/og-image.jpg`;

export interface PageSeo {
  path: string;
  title: string;
  description: string;
  robots: string;
}

export const PAGE_SEO: Record<NavPage, PageSeo> = {
  home: {
    path: '/',
    title: 'Sheikh Abdullah Humeid Quran Recitations | Listen to 114 Surahs',
    description:
      'Listen to the peaceful Quran recitations of Sheikh Abdullah Humeid online. Explore all 114 Surahs and 30 Juz with Arabic and English names, search, playlists, favourites, and audio and video modes.',
    robots: 'index, follow, max-image-preview:large',
  },
  surahs: {
    path: '/surahs',
    title: 'All 114 Surahs — Sheikh Abdullah Humeid Quran Recitations',
    description:
      'Browse and search all 114 Surahs recited by Sheikh Abdullah Humeid with Arabic and English names, Makki and Madani filters, durations, and clear notes for partial recitations.',
    robots: 'index, follow, max-image-preview:large',
  },
  juz: {
    path: '/juz',
    title: 'Browse 30 Juz — Sheikh Abdullah Humeid Quran Recitations',
    description:
      'Listen sequentially through all 30 Juz of the Quran recited by Sheikh Abdullah Humeid. Every Juz groups its Surahs in order with Arabic and English names.',
    robots: 'index, follow, max-image-preview:large',
  },
  favourites: {
    path: '/favourites',
    title: 'Favourites & Playlists — Abdullah Humeid Quran Recitations',
    description:
      'Access your saved favourite Surahs, personal playlists, and continue-listening progress stored locally in your browser.',
    robots: 'noindex, follow',
  },
  about: {
    path: '/about',
    title: 'About — Abdullah Humeid Quran Recitations',
    description:
      'Learn about this independent, unofficial listening space for Sheikh Abdullah Humeid Quran recitations, keyboard shortcuts, and how to share feedback.',
    robots: 'index, follow, max-image-preview:large',
  },
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function applyPageSeo(page: NavPage): void {
  if (typeof document === 'undefined') return;
  const meta = PAGE_SEO[page];
  const canonicalUrl = `${SITE_URL}${meta.path}`;

  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('name', 'robots', meta.robots);
  upsertCanonical(canonicalUrl);

  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', OG_IMAGE_URL);

  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);
  upsertMeta('name', 'twitter:image', OG_IMAGE_URL);
}
