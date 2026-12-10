import { buildMetadata } from '@chirag127/seo';
import type { Metadata } from 'next';
import { HubView } from '@/components/views';
import { SITE } from '@/lib/seo';
import { HUB } from '@/lib/taxonomy';

export const metadata: Metadata = buildMetadata({
  site: SITE,
  page: { title: HUB.name, description: HUB.tagline, path: HUB.url },
});

export default function HomePage() {
  return <HubView page={1} />;
}
