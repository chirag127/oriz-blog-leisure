import { HUB } from './taxonomy';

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

/** Prefixes an app-relative path (`/chess/`) with the Worker base path (`/blog/leisure`). */
export function withBase(path: string): string {
  return `${HUB.basePath}${path.startsWith('/') ? path : `/${path}`}`;
}
