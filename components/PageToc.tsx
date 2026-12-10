'use client';

import type { TOCItemType } from 'fumadocs-core/toc';
import { TOCProvider, TOCScrollArea } from 'fumadocs-ui/components/toc';
import { TOCItem, TOCItems } from 'fumadocs-ui/components/toc/default';

/** Right-hand "On this page" list (Fumadocs default TOC, highlights the heading in view). */
export function PageToc({ toc }: { readonly toc: TOCItemType[] }) {
  if (toc.length === 0) return null;
  return (
    <nav aria-label="On this page" className="flex max-h-[calc(100svh-2rem)] flex-col">
      <p className="mb-2 text-sm font-medium text-foreground">On this page</p>
      <TOCProvider toc={toc}>
        <TOCScrollArea>
          <TOCItems>
            {toc.map((item) => (
              <TOCItem key={item.url} item={item} />
            ))}
          </TOCItems>
        </TOCScrollArea>
      </TOCProvider>
    </nav>
  );
}
