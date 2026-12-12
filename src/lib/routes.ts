import {
  getAllPosts,
  getPostsByCategory,
  getPostsBySubcategory,
  POSTS_PER_PAGE,
  type PostRecord,
} from './posts';
import { CATEGORIES, type CategoryDef, getCategory, getSubcategory, type SubcategoryDef } from './taxonomy';

export type HubRoute =
  | { readonly kind: 'post'; readonly post: PostRecord }
  | { readonly kind: 'hub'; readonly page: number }
  | { readonly kind: 'category'; readonly category: CategoryDef; readonly page: number }
  | {
      readonly kind: 'subcategory';
      readonly category: CategoryDef;
      readonly subcategory: SubcategoryDef;
      readonly page: number;
    };

function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / POSTS_PER_PAGE));
}

function parsePage(value: string | undefined, total: number): number | null {
  if (!value || !/^[1-9]\d*$/.test(value)) return null;
  const page = Number(value);
  return page >= 2 && page <= pageCount(total) ? page : null;
}

/** Turns a catch-all path (`['chess']`, `['music', 'page', '2']`) into a page, or null for a 404. */
export function resolveRoute(path: readonly string[]): HubRoute | null {
  const [a, b, c, d, ...extra] = path;
  if (!a || extra.length > 0) return null;

  if (a === 'page' && b && !c) {
    const page = parsePage(b, getAllPosts().length);
    return page ? { kind: 'hub', page } : null;
  }

  const category = getCategory(a);
  if (!category) {
    if (b) return null;
    const post = getAllPosts().find((item) => item.slug === a);
    return post ? { kind: 'post', post } : null;
  }

  const categoryPosts = getPostsByCategory(category.slug);
  if (!b) return categoryPosts.length > 0 ? { kind: 'category', category, page: 1 } : null;
  if (b === 'page' && c && !d) {
    const page = parsePage(c, categoryPosts.length);
    return page ? { kind: 'category', category, page } : null;
  }

  const subcategory = getSubcategory(category.slug, b);
  if (!subcategory) return null;
  const subPosts = getPostsBySubcategory(category.slug, subcategory.slug);
  if (subPosts.length === 0) return null;
  if (!c) return { kind: 'subcategory', category, subcategory, page: 1 };
  if (c === 'page' && d) {
    const page = parsePage(d, subPosts.length);
    return page ? { kind: 'subcategory', category, subcategory, page } : null;
  }
  return null;
}

/** Every catch-all path the static export must render. */
export function allRoutePaths(): string[][] {
  const paths: string[][] = [];
  const posts = getAllPosts();
  for (const post of posts) paths.push([post.slug]);
  for (let page = 2; page <= pageCount(posts.length); page++) paths.push(['page', String(page)]);

  for (const category of CATEGORIES) {
    const categoryPosts = getPostsByCategory(category.slug);
    if (categoryPosts.length === 0) continue;
    paths.push([category.slug]);
    for (let page = 2; page <= pageCount(categoryPosts.length); page++) {
      paths.push([category.slug, 'page', String(page)]);
    }
    for (const sub of category.subcategories) {
      const subPosts = getPostsBySubcategory(category.slug, sub.slug);
      if (subPosts.length === 0) continue;
      paths.push([category.slug, sub.slug]);
      for (let page = 2; page <= pageCount(subPosts.length); page++) {
        paths.push([category.slug, sub.slug, 'page', String(page)]);
      }
    }
  }
  return paths;
}
