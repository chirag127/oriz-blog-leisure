// Server component: builds the left sidebar nav tree from the taxonomy and live post counts.
import type { NavGroup, SiteNav } from '@chirag127/layout';
import type { ReactNode } from 'react';
import { getCategoryCounts, getSubcategoryCounts } from '@/lib/posts';
import { CATEGORIES, categoryHref, HUB, subcategoryHref } from '@/lib/taxonomy';
import { HubShell } from './HubShell';

interface SiteFrameProps {
  readonly children: ReactNode;
}

export function SiteFrame({ children }: SiteFrameProps) {
  const categoryCounts = getCategoryCounts();
  const subCounts = getSubcategoryCounts();

  const groups: NavGroup[] = CATEGORIES.map((category, index) => {
    const catCount = categoryCounts.get(category.slug) ?? 0;
    const populatedSubs = category.subcategories.filter(
      (sub) => (subCounts.get(`${category.slug}/${sub.slug}`) ?? 0) > 0,
    );
    const items = populatedSubs.map((sub) => {
      const count = subCounts.get(`${category.slug}/${sub.slug}`) ?? 0;
      return {
        title: sub.name,
        href: subcategoryHref(category.slug, sub.slug),
        badge: (
          <span className="text-xs tabular-nums text-muted-foreground">
            {count}
            <span className="sr-only"> posts</span>
          </span>
        ),
      };
    });

    return {
      title: category.name,
      defaultOpen: index === 0,
      hub:
        catCount > 0
          ? {
              title: `All ${category.name.toLowerCase()}`,
              href: categoryHref(category.slug),
            }
          : undefined,
      items:
        items.length > 0
          ? items
          : catCount > 0
            ? [{ title: `Browse ${category.name}`, href: categoryHref(category.slug) }]
            : [],
    };
  }).filter((group) => group.items.length > 0 || Boolean(group.hub));

  const nav: SiteNav = {
    label: 'Leisure categories',
    items: [{ title: 'Leisure home', href: '/' }],
    groups,
    bottomItems: [
      { title: 'All Oriz blog hubs', href: 'https://oriz.in/blog/' },
      { title: 'Sitemap', href: `${HUB.url}sitemap.xml` },
    ],
  };

  return <HubShell nav={nav}>{children}</HubShell>;
}
