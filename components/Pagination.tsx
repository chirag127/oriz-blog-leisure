import Link from 'next/link';

interface PaginationProps {
  readonly page: number;
  readonly totalPages: number;
  /** App-relative href for a page number. */
  readonly hrefFor: (page: number) => string;
}

export function Pagination({ page, totalPages, hrefFor }: PaginationProps) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const linkClass =
    'inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-sm hover:bg-accent';
  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center gap-2">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} className={linkClass} rel="prev">
          Previous
        </Link>
      )}
      {pages.map((n) =>
        n === page ? (
          <span key={n} aria-current="page" className={`${linkClass} bg-primary text-primary-foreground`}>
            {n}
          </span>
        ) : (
          <Link key={n} href={hrefFor(n)} className={linkClass}>
            {n}
          </Link>
        ),
      )}
      {page < totalPages && (
        <Link href={hrefFor(page + 1)} className={linkClass} rel="next">
          Next
        </Link>
      )}
    </nav>
  );
}
