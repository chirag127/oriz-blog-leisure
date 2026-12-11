# oriz-blog-leisure

Leisure blog hub for oriz.in, served at `https://oriz.in/blog/leisure/`.
Evergreen guides on movies, streaming, video games, chess, crafts, collecting, photography, music and design.

## Where this repo lives

- Repo: `chirag127/oriz-blog-leisure`.
- It is a Git submodule at `hubs/oriz-blog-leisure/` in the blog umbrella `chirag127/oriz-guides`.
- `oriz-guides` is itself part of the top umbrella `chirag127/oriz-root` (home site, apps, guides, kit).

## Stack

Next.js 16 static export, Fumadocs UI pieces, kit shell from vendored `@chirag127/*` tarballs,
Pagefind search, and an assets-only Cloudflare Worker.

## Commands

```sh
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm check:budget
pnpm check:files
```

See `AGENTS.md` and `okf/index.md` for details.

## License

MIT
