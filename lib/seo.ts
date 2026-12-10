import type { SiteConfig } from '@chirag127/seo';
import { HUB } from './taxonomy';

export const SITE: SiteConfig = {
  name: HUB.name,
  url: HUB.url,
  tagline: HUB.tagline,
  description: HUB.tagline,
  locale: 'en_IN',
  defaultOgImage: 'og-default.svg',
  icons: {
    icon: [{ url: `${HUB.basePath}/favicon.svg`, type: 'image/svg+xml' }],
  },
  manifest: false,
};

/** Resolves a path relative to the Leisure hub (`https://oriz.in/blog/leisure/`). */
export function hubAbsoluteUrl(appRelativePath: string): string {
  const trimmed = appRelativePath.replace(/^\/+/, '');
  return new URL(trimmed, HUB.url).href;
}
