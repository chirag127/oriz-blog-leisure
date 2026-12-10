# oriz-blog-leisure agent instructions

Leisure blog hub for oriz.in (`/blog/leisure/`). Next.js 16 static export, Fumadocs UI pieces, kit shell from
vendored `@chirag127/*` tarballs. Read `okf/index.md` first.

## Layout

- `content/<category>/<subcategory>/<slug>.mdx`: posts. Frontmatter contract in `okf/decisions.md`.
- `lib/`: taxonomy, post loading (TOC, FAQ, glossary, related posts at build time), MDX compile, routes, links.
- `components/`: kit shell wrapper, views, MDX components (Callout, Chart, Mermaid, ToolLink).
- `app/[...path]/page.tsx`: flat posts `/<slug>/`, category and subcategory listings, `/page/N/` pagination.
- `scripts/`: postbuild (RSC flatten), check-budget (copied from oriz-kit), check-files, serve-out.
- `vendor/`: kit tarballs (`file:` dependencies). Refresh from `../oriz-kit/.tarballs/`.

## Commands

| Job | Command | Healthy output |
| --- | --- | --- |
| Install | `pnpm install` | `Done in ...` |
| Typecheck | `pnpm typecheck` | no output, exit 0 |
| Lint | `pnpm lint` | `Checked N files ... No fixes applied.` |
| Test | `pnpm test` | `Test Files  1 passed (1)` |
| Build | `pnpm build` | `postbuild: flattened ...` then Pagefind `Indexed N pages` |
| Budget | `pnpm check:budget` | `budget OK: N pages; JS max N KB of 300 KB` |
| Files | `pnpm check:files` | `file check OK: N files (limit 19000)` |
| Preview | `PORT=4391 pnpm preview` | serves `http://127.0.0.1:<port>/blog/leisure/` |

## Rules

- No AI calls at build or run time. TL;DR is written in frontmatter.
- `sensitive: true` turns every ad off on that post (slot and Auto ads).
- Worker is assets-only (no `main`), `assets.base_path` equals Next.js `basePath` (`/blog/leisure`).
- Deploy to workers.dev only; the Finalize stage adds oriz.in routes.
- Never edit content files from a site-shell task; content has its own agent.
