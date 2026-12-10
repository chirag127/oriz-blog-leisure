import { Analytics, ConsentBanner } from '@chirag127/consent';
import { themeInitScript } from '@chirag127/layout';
import { buildMetadata } from '@chirag127/seo';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { HubAdsProvider } from '@/components/HubAdsProvider';
import { SiteFrame } from '@/components/SiteFrame';
import { getAllPosts } from '@/lib/posts';
import { SITE } from '@/lib/seo';
import { postHref } from '@/lib/taxonomy';
import './globals.css';

export const metadata: Metadata = buildMetadata({ site: SITE });

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  colorScheme: 'light dark',
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  // Ads stay off on every post whose frontmatter sets `sensitive: true`.
  const sensitivePaths = getAllPosts()
    .filter((post) => post.sensitive)
    .map((post) => postHref(post.slug));

  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: tiny kit theme script prevents a light/dark flash */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-svh antialiased">
        <HubAdsProvider
          enabled={process.env.NEXT_PUBLIC_ADS_ENABLED}
          client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT}
          sensitivePaths={sensitivePaths}
        >
          <SiteFrame>{children}</SiteFrame>
        </HubAdsProvider>
        <ConsentBanner privacyHref="https://oriz.in/privacy/" />
        <Analytics
          cloudflareToken={process.env.NEXT_PUBLIC_CF_BEACON_TOKEN}
          ga4Id={process.env.NEXT_PUBLIC_GA4_ID}
          clarityId={process.env.NEXT_PUBLIC_CLARITY_ID}
        />
      </body>
    </html>
  );
}
