'use client';

import { AdsProvider } from '@chirag127/ads';
import { normalizePath } from '@chirag127/layout';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

interface HubAdsProviderProps {
  readonly enabled: string | boolean | undefined;
  readonly client: string | undefined;
  readonly sensitivePaths: readonly string[];
  readonly children: ReactNode;
}

/**
 * Wraps `@chirag127/ads` and hard-disables AdSense (including Auto ads) on any post
 * whose frontmatter sets `sensitive: true`.
 */
export function HubAdsProvider({ enabled, client, sensitivePaths, children }: HubAdsProviderProps) {
  const pathname = usePathname() ?? '/';
  const normalized = normalizePath(pathname);
  const isSensitive = sensitivePaths.some((path) => normalizePath(path) === normalized);

  return (
    <AdsProvider enabled={isSensitive ? false : enabled} client={client} autoAds={!isSensitive}>
      {children}
    </AdsProvider>
  );
}
