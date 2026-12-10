import { buildMetadata } from '@chirag127/seo';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { HubView, ListingView, PostView } from '@/components/views';
import { getPostsByCategory, getPostsBySubcategory } from '@/lib/posts';
import { allRoutePaths, type HubRoute, resolveRoute } from '@/lib/routes';
import { hubAbsoluteUrl, SITE } from '@/lib/seo';
import { categoryHref, HUB, hubPageHref, postHref, subcategoryHref } from '@/lib/taxonomy';

export const dynamicParams = false;

interface PageProps {
  readonly params: Promise<{ path: string[] }>;
}

export function generateStaticParams(): { path: string[] }[] {
  return allRoutePaths().map((path) => ({ path }));
}

function routeMeta(route: HubRoute): { title: string; description: string; path: string } {
  switch (route.kind) {
    case 'post':
      return {
        title: route.post.title,
        description: route.post.description,
        path: postHref(route.post.slug),
      };
    case 'hub':
      return {
        title: `All Leisure guides, page ${route.page}`,
        description: HUB.tagline,
        path: hubPageHref(route.page),
      };
    case 'category':
      return {
        title: route.page > 1 ? `${route.category.name}, page ${route.page}` : route.category.name,
        description: route.category.description,
        path: categoryHref(route.category.slug, route.page),
      };
    case 'subcategory':
      return {
        title:
          route.page > 1
            ? `${route.subcategory.name}, page ${route.page}`
            : `${route.subcategory.name}: ${route.category.name}`,
        description: route.subcategory.summary,
        path: subcategoryHref(route.category.slug, route.subcategory.slug, route.page),
      };
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { path } = await params;
  const route = resolveRoute(path);
  if (!route) return {};
  const meta = routeMeta(route);
  const isPost = route.kind === 'post';
  return buildMetadata({
    site: SITE,
    page: {
      title: meta.title,
      description: meta.description,
      path: hubAbsoluteUrl(meta.path),
      type: isPost ? 'article' : 'website',
      publishedTime: isPost ? route.post.published : undefined,
      modifiedTime: isPost ? route.post.updated : undefined,
      authors: isPost ? [route.post.author] : undefined,
      keywords: isPost ? route.post.tags : undefined,
    },
  });
}

export default async function CatchAllPage({ params }: PageProps) {
  const { path } = await params;
  const route = resolveRoute(path);
  if (!route) notFound();
  switch (route.kind) {
    case 'post':
      return <PostView post={route.post} />;
    case 'hub':
      return <HubView page={route.page} />;
    case 'category':
      return (
        <ListingView
          category={route.category}
          posts={getPostsByCategory(route.category.slug)}
          page={route.page}
        />
      );
    case 'subcategory':
      return (
        <ListingView
          category={route.category}
          subcategory={route.subcategory}
          posts={getPostsBySubcategory(route.category.slug, route.subcategory.slug)}
          page={route.page}
        />
      );
  }
}
