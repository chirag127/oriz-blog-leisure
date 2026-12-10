'use client';

import { ConsentSettingsButton } from '@chirag127/consent';
import { SiteShell as KitShell, orizSections, orizSettingsHref, type SiteNav } from '@chirag127/layout';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { HUB } from '@/lib/taxonomy';

interface HubShellProps {
  readonly nav: SiteNav;
  readonly children: ReactNode;
}

function withBasePath(url: string, basePath: string): string {
  const trimmed = url.trim();
  if (!trimmed || /^[a-z][a-z0-9+.-]*:/i.test(trimmed) || trimmed.startsWith('//')) return trimmed;
  const base = basePath.replace(/\/+$/, '');
  if (trimmed === base || trimmed.startsWith(`${base}/`)) return trimmed;
  return `${base}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
}

const BRAND_ICON = (
  <span
    className="grid size-7 place-items-center rounded-md bg-primary text-xs font-bold text-primary-foreground"
    aria-hidden="true"
  >
    OZ
  </span>
);

const SECTIONS = orizSections(HUB.origin);
const SETTINGS_HREF = orizSettingsHref(HUB.origin);

/**
 * Shared non-sticky kit shell for the Leisure hub:
 * - Top header with global oriz.in sections, Pagefind Ctrl+K search, settings gear and theme toggle.
 * - Left sidebar with this hub's categories and subcategories (and phone drawer below 1024px).
 * - Full-width content area (`max-w-6xl`) so posts can pair a readable prose column with a right-hand TOC.
 */
export function HubShell({ nav, children }: HubShellProps) {
  const pathname = usePathname() ?? '/';
  const year = new Date().getFullYear();

  return (
    <KitShell
      brand={{ name: HUB.name, href: '/', icon: BRAND_ICON }}
      nav={nav}
      sections={SECTIONS}
      settingsHref={SETTINGS_HREF}
      currentPath={pathname}
      linkComponent={Link}
      contentWidth="full"
      mainClassName="max-w-6xl"
      search={{
        bundlePath: `${HUB.basePath}/pagefind/`,
        placeholder: 'Search Leisure guides...',
        label: 'Search Leisure...',
        onNavigate: (url) => {
          window.location.assign(withBasePath(url, HUB.basePath));
        },
      }}
      footer={{
        brandName: HUB.name,
        tagline: HUB.tagline,
        columns: [
          {
            title: 'Leisure categories',
            items: [
              { title: 'Movies, TV and streaming', href: '/movies-tv/' },
              { title: 'Video games and esports', href: '/video-games/' },
              { title: 'Chess, puzzles and tabletop', href: '/games-and-puzzles/' },
              { title: 'Crafts and making', href: '/crafts/' },
            ],
          },
          {
            title: 'More hobbies',
            items: [
              { title: 'Collecting and niche hobbies', href: '/collecting-and-hobbies/' },
              { title: 'Photography and video', href: '/photography/' },
              { title: 'Music and audio', href: '/music/' },
              { title: 'Design and digital art', href: '/design-and-art/' },
            ],
          },
          {
            title: 'Oriz',
            items: [
              { title: 'All blog hubs', href: `${HUB.origin}/blog/` },
              { title: 'All tools', href: `${HUB.origin}/tools/` },
              { title: 'Settings', href: SETTINGS_HREF },
              { title: 'Source code (MIT)', href: HUB.repoUrl },
            ],
          },
        ],
        bottom: (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>© {year} Oriz by Chirag Singhal. Evergreen, non-sponsored guides.</span>
            <ConsentSettingsButton className="text-xs underline-offset-4 hover:text-foreground hover:underline" />
          </div>
        ),
      }}
    >
      {children}
    </KitShell>
  );
}
