# oriz-blog-leisure agent instructions

Leisure blog hub for oriz.in (`/blog/leisure/`). Astro 7 static site, oriz-shell and oriz-design from
`file:` links to oriz-kit. Read `okf/index.md` first.

## Location

- This repo (`chirag127/oriz-blog-leisure`) is a Git submodule at `hubs/oriz-blog-leisure/` inside the blog
  umbrella `chirag127/oriz-guides`. The umbrella sits inside the top umbrella `chirag127/oriz-root` (home site;
  submodules `apps/`, `guides/`, `kit/`).
- Workspace path: `C:/ws/repos/own/public/oriz-in/guides/hubs/oriz-blog-leisure`. The kit is at
  `C:/ws/repos/own/public/oriz-in/kit`, which is `../../../kit` from this folder.
- Commit and push here first, then bump the pointer in `oriz-guides`.

## Layout

- `content/<category>/<subcategory>/<slug>.mdx`: posts. Frontmatter contract in `okf/decisions.md`.
- `lib/`: taxonomy, post loading (TOC, FAQ, glossary, related posts at build time), MDX compile, routes, links.
- `components/`: kit shell wrapper, views, MDX components (Callout, Chart, Mermaid, ToolLink).
- `app/[...path]/page.tsx`: flat posts `/<slug>/`, category and subcategory listings, `/page/N/` pagination.
- `scripts/`: postbuild (RSC flatten), check-budget (copied from oriz-kit), check-files, serve-out.
- `vendor/`: kit tarballs (`file:` dependencies). Refresh from `../../../kit/.tarballs/` (the oriz-kit repo).

## Commands

| Job | Command | Healthy output |
| --- | --- | --- |
| Install | `npm install` | `Done in ...` |
| Typecheck | `npm run typecheck` | no output, exit 0 |
| Lint | `npm run lint` | `Checked N files ... No fixes applied.` |
| Test | `npm run test` | `Test Files  1 passed (1)` |
| Build | `npm run build` | `postbuild: flattened ...` then Pagefind `Indexed N pages` |
| Budget | `npm run check:budget` | `budget OK: N pages; JS max N KB of 300 KB` |
| Files | `npm run check:files` | `file check OK: N files (limit 19000)` |
| Preview | `npm run preview` | serves `http://127.0.0.1:<port>/blog/leisure/` |

## Rules

- No AI calls at build or run time. TL;DR is written in frontmatter.
- `sensitive: true` turns every ad off on that post (slot and Auto ads).
- Worker is assets-only (no `main`), `assets.base_path` equals Next.js `basePath` (`/blog/leisure`).
- Deploy to workers.dev only; the Finalize stage adds oriz.in routes.
- Never edit content files from a site-shell task; content has its own agent.
