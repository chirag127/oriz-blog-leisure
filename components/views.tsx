// Server views for the hub home, listing pages and posts. All data is read at build time.
import { AdSlot } from '@chirag127/ads';
import type { Crumb } from '@chirag127/layout';
import {
  articleJsonLd,
  breadcrumbListJsonLd,
  faqPageJsonLd,
  JsonLd,
  type JsonLdObject,
  webSiteJsonLd,
} from '@chirag127/seo';
import Link from 'next/link';
import { compilePostMdx } from '@/lib/mdx';
import { getAllPosts, getCategoryCounts, type PostRecord, paginate } from '@/lib/posts';
import { hubAbsoluteUrl } from '@/lib/seo';
import {
  CATEGORIES,
  type CategoryDef,
  categoryHref,
  getCategory,
  getSubcategory,
  HUB,
  hubPageHref,
  postHref,
  type SubcategoryDef,
  subcategoryHref,
} from '@/lib/taxonomy';
import { Breadcrumbs } from './Breadcrumbs';
import { InlineToc } from './InlineToc';
import { MDX_COMPONENTS } from './mdx';
import { PageToc } from './PageToc';
import { Pagination } from './Pagination';
import { formatDate, PostGrid } from './PostCard';

const AD_SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT_INPAGE ?? '';

const BLOG_CRUMB: Crumb = { title: 'Blog', href: `${HUB.origin}/blog/` };
const HUB_CRUMB: Crumb = { title: 'Leisure', href: '/' };

function crumbsToJsonLd(items: readonly Crumb[], lastPath: string): JsonLdObject {
  return breadcrumbListJsonLd(
    items.map((item, index) => ({
      name: item.title,
      url:
        index === items.length - 1
          ? hubAbsoluteUrl(lastPath)
          : item.href?.startsWith('http')
            ? item.href
            : hubAbsoluteUrl(item.href ?? '/'),
    })),
  );
}

export function HubView({ page }: { readonly page: number }) {
  const posts = getAllPosts();
  const counts = getCategoryCounts();
  const pillars = posts.filter((post) => post.type === 'pillar');
  const latest = paginate(posts, page);
  const crumbs: Crumb[] = [BLOG_CRUMB, { title: 'Leisure' }];
  const path = hubPageHref(page);

  return (
    <div className="flex flex-col gap-10">
      <JsonLd
        data={[
          webSiteJsonLd({ name: HUB.name, url: HUB.url, description: HUB.tagline, inLanguage: 'en-IN' }),
          crumbsToJsonLd(crumbs, path),
        ]}
      />
      <Breadcrumbs items={crumbs} />
      <header className="flex flex-col gap-3">
        <p className="text-sm font-medium text-muted-foreground">Oriz blog hub</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{HUB.title}</h1>
        <p className="max-w-3xl text-base text-muted-foreground">{HUB.tagline}</p>
        <p className="text-sm text-muted-foreground">
          {posts.length} guides across {CATEGORIES.filter((c) => (counts.get(c.slug) ?? 0) > 0).length}{' '}
          categories. No sponsored posts, no affiliate links.
        </p>
      </header>

      {page === 1 && (
        <section aria-labelledby="categories" className="flex flex-col gap-4">
          <h2 id="categories" className="text-xl font-semibold">
            Categories
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {CATEGORIES.map((category) => {
              const count = counts.get(category.slug) ?? 0;
              const body = (
                <>
                  <span className="text-base font-semibold">{category.name}</span>
                  <span className="text-sm text-muted-foreground">{category.description}</span>
                  <span className="mt-auto text-xs text-muted-foreground">
                    {count === 0 ? 'Coming soon' : `${count} ${count === 1 ? 'guide' : 'guides'}`}
                  </span>
                </>
              );
              const className =
                'flex flex-col gap-2 rounded-xl border bg-card p-4 text-card-foreground transition-colors';
              return count > 0 ? (
                <Link
                  key={category.slug}
                  href={categoryHref(category.slug)}
                  className={`${className} hover:border-foreground/30 hover:bg-accent/40`}
                >
                  {body}
                </Link>
              ) : (
                <div key={category.slug} className={`${className} opacity-70`}>
                  {body}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {page === 1 && pillars.length > 0 && (
        <section aria-labelledby="guides" className="flex flex-col gap-4">
          <h2 id="guides" className="text-xl font-semibold">
            Complete guides
          </h2>
          <PostGrid posts={pillars} />
        </section>
      )}

      <section aria-labelledby="latest" className="flex flex-col gap-4">
        <h2 id="latest" className="text-xl font-semibold">
          {page === 1 ? 'Latest guides' : `All guides, page ${page}`}
        </h2>
        <PostGrid posts={latest.items} />
        <Pagination page={latest.page} totalPages={latest.totalPages} hrefFor={hubPageHref} />
      </section>
      <AdSlot slot={AD_SLOT} />
    </div>
  );
}

interface ListingProps {
  readonly category: CategoryDef;
  readonly subcategory?: SubcategoryDef;
  readonly posts: readonly PostRecord[];
  readonly page: number;
}

export function ListingView({ category, subcategory, posts, page }: ListingProps) {
  const result = paginate(posts, page);
  const hrefFor = (n: number) =>
    subcategory ? subcategoryHref(category.slug, subcategory.slug, n) : categoryHref(category.slug, n);
  const crumbs: Crumb[] = subcategory
    ? [
        BLOG_CRUMB,
        HUB_CRUMB,
        { title: category.name, href: categoryHref(category.slug) },
        { title: subcategory.name },
      ]
    : [BLOG_CRUMB, HUB_CRUMB, { title: category.name }];
  const subCounts = new Map<string, number>();
  for (const post of posts) subCounts.set(post.subcategory, (subCounts.get(post.subcategory) ?? 0) + 1);

  return (
    <div className="flex flex-col gap-8">
      <JsonLd data={crumbsToJsonLd(crumbs, hrefFor(page))} />
      <Breadcrumbs items={crumbs} />
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">
          {subcategory ? subcategory.name : category.name}
          {page > 1 && <span className="text-muted-foreground"> (page {page})</span>}
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          {subcategory ? subcategory.summary : category.description}
        </p>
        <p className="text-sm text-muted-foreground">
          {posts.length} {posts.length === 1 ? 'guide' : 'guides'}. Complete guides are listed first.
        </p>
      </header>

      {!subcategory && (
        <nav aria-label="Topics" className="flex flex-wrap gap-2">
          {category.subcategories
            .filter((sub) => (subCounts.get(sub.slug) ?? 0) > 0)
            .map((sub) => (
              <Link
                key={sub.slug}
                href={subcategoryHref(category.slug, sub.slug)}
                className="rounded-full border px-3 py-1 text-sm transition-colors hover:bg-accent"
              >
                {sub.name} <span className="text-muted-foreground">({subCounts.get(sub.slug)})</span>
              </Link>
            ))}
        </nav>
      )}

      <PostGrid posts={result.items} />
      <Pagination page={result.page} totalPages={result.totalPages} hrefFor={hrefFor} />
      <AdSlot slot={AD_SLOT} />
    </div>
  );
}

export async function PostView({ post }: { readonly post: PostRecord }) {
  const { Content, toc } = await compilePostMdx(post.body, post.glossary);
  const category = getCategory(post.category);
  const sub = getSubcategory(post.category, post.subcategory);
  const crumbs: Crumb[] = [
    BLOG_CRUMB,
    HUB_CRUMB,
    { title: category?.name ?? post.category, href: categoryHref(post.category) },
    { title: sub?.name ?? post.subcategory, href: subcategoryHref(post.category, post.subcategory) },
    { title: post.title },
  ];
  const url = hubAbsoluteUrl(postHref(post.slug));
  const jsonLd: JsonLdObject[] = [
    articleJsonLd({
      headline: post.title,
      description: post.description,
      url,
      datePublished: post.published,
      dateModified: post.updated,
      authorName: post.author,
      publisherName: 'Oriz',
    }),
    crumbsToJsonLd(crumbs, postHref(post.slug)),
  ];
  if (post.faqs.length > 0) jsonLd.push(faqPageJsonLd(post.faqs));

  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_15rem]">
      <article className="flex min-w-0 flex-col gap-6" data-pagefind-body>
        <JsonLd data={jsonLd} />
        <Breadcrumbs items={crumbs} />
        <header className="flex flex-col gap-3">
          <div
            className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
            data-pagefind-ignore="all"
          >
            {post.type === 'pillar' && (
              <span className="rounded-full bg-primary px-2 py-0.5 font-medium text-primary-foreground">
                Complete guide
              </span>
            )}
            <Link href={subcategoryHref(post.category, post.subcategory)} className="hover:underline">
              {sub?.name}
            </Link>
            <span aria-hidden="true">·</span>
            <span>{post.readingMinutes} min read</span>
          </div>
          <h1
            className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl"
            data-pagefind-meta="title"
          >
            {post.title}
          </h1>
          <p className="text-lg text-muted-foreground">{post.description}</p>
          <p className="text-sm text-muted-foreground" data-pagefind-ignore="all">
            By {post.author}. Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>. Facts
            last checked <time dateTime={post.lastChecked}>{formatDate(post.lastChecked)}</time>.
          </p>
        </header>

        <section aria-label="TL;DR" className="rounded-xl border bg-muted/50 p-4">
          <p className="mb-1 text-sm font-semibold">TL;DR</p>
          <p className="text-sm leading-relaxed">{post.tldr}</p>
        </section>

        {toc.length > 2 && <InlineToc toc={toc} />}

        <div className="prose max-w-none oz-prose">
          <Content components={MDX_COMPONENTS} />
        </div>

        {!post.sensitive && <AdSlot slot={AD_SLOT} />}

        {post.ymyl && (
          <aside className="rounded-xl border p-4 text-sm text-muted-foreground" data-pagefind-ignore="all">
            This page touches law, health or money. It is general information, not professional advice. Check
            the primary sources below before you act. Last checked {formatDate(post.lastChecked)}.
          </aside>
        )}

        {post.related.length > 0 && (
          <section aria-labelledby="related" className="flex flex-col gap-4" data-pagefind-ignore="all">
            <h2 id="related" className="text-xl font-semibold">
              Related guides
            </h2>
            <PostGrid posts={post.related} />
          </section>
        )}
      </article>
      <aside className="hidden xl:block" data-pagefind-ignore="all">
        <div className="sticky top-6">
          <PageToc toc={toc} />
        </div>
      </aside>
    </div>
  );
}
