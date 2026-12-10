import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-start gap-4 py-12">
      <p className="text-sm font-medium text-muted-foreground">404</p>
      <h1 className="text-3xl font-bold tracking-tight">This page is not here</h1>
      <p className="max-w-xl text-muted-foreground">
        The guide may have moved. Try the Leisure home page or press Ctrl+K to search all Leisure guides.
      </p>
      <Link href="/" className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent">
        Go to Leisure home
      </Link>
    </div>
  );
}
