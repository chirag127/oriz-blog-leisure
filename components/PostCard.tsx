import Link from 'next/link';
import type { PostSummary } from '@/lib/posts';
import { getCategory, getSubcategory, postHref } from '@/lib/taxonomy';

export function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function PostCard({ post }: { readonly post: PostSummary }) {
  const sub = getSubcategory(post.category, post.subcategory);
  const category = getCategory(post.category);
  return (
    <article className="flex flex-col gap-2 rounded-xl border bg-card p-4 text-card-foreground transition-colors hover:border-foreground/30 hover:bg-accent/40">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {post.type === 'pillar' && (
          <span className="rounded-full bg-primary px-2 py-0.5 font-medium text-primary-foreground">
            Complete guide
          </span>
        )}
        <span>{sub?.name ?? category?.name}</span>
        <span aria-hidden="true">·</span>
        <span>{post.readingMinutes} min read</span>
      </div>
      <h3 className="text-base font-semibold leading-snug">
        <Link href={postHref(post.slug)} className="hover:underline">
          {post.title}
        </Link>
      </h3>
      <p className="line-clamp-3 text-sm text-muted-foreground">{post.description}</p>
      <p className="mt-auto text-xs text-muted-foreground">Updated {formatDate(post.updated)}</p>
    </article>
  );
}

export function PostGrid({ posts }: { readonly posts: readonly PostSummary[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {posts.map((post) => (
        <PostCard key={post.slug} post={post} />
      ))}
    </div>
  );
}
