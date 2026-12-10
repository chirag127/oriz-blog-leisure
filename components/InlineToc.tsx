import type { TOCItemType } from 'fumadocs-core/toc';

/** In-content table of contents. Native <details>, so it works with no JavaScript. */
export function InlineToc({ toc }: { readonly toc: readonly TOCItemType[] }) {
  if (toc.length === 0) return null;
  return (
    <details
      className="not-prose group rounded-lg border bg-card text-card-foreground"
      data-pagefind-ignore="all"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 text-sm font-medium [&::-webkit-details-marker]:hidden">
        Contents
        <span
          aria-hidden="true"
          className="transition-transform group-open:rotate-180 motion-reduce:transition-none"
        >
          ▾
        </span>
      </summary>
      <ol className="flex flex-col gap-0.5 px-4 pb-3 text-sm text-muted-foreground">
        {toc.map((item) => (
          <li key={item.url} style={{ paddingInlineStart: item.depth > 2 ? 16 : 0 }}>
            <a href={item.url} className="block py-1 hover:text-foreground hover:underline">
              {item.title}
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}
