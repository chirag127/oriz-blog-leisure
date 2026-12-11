---
type: Reference
description: How the leisure hub site shell is built, rendered and deployed (Next.js 16 static export, kit shell, Worker).
tags: [site, nextjs, fumadocs, worker, ads, seo]
generated: { by: claude-code, at: 2026-12-11 }
---

# Leisure hub site shell

## URLs

- Base path `/blog/leisure` (Next.js `basePath` and Worker `assets.base_path`).
- Posts are flat: `/blog/leisure/<slug>/`. Listings: `/<category>/`, `/<category>/<subcategory>/`, each with `/page/N/` (12 per page).
- Content links written as `/blog/<slug>/` for posts in this hub are rewritten to `/blog/leisure/<slug>/` at build time. Other root paths (`/blog/tax/`, `/money/inflation/`) become absolute `https://oriz.in/...` links.

## Rendering (all at build time)

- MDX is compiled with `@mdx-js/mdx` `evaluate` in the server component, so no MDX runtime ships.
- Rehype plugins in `lib/rehype.ts` add heading IDs, collect the TOC, and add CSS-only glossary popovers (first use of each term in paragraphs and list items).
- Glossary: the post's "Words you will see on this page" table, then a hub default list.
- Related posts: same subcategory, same category, shared tags, pillar/supporting link.
- FAQPage JSON-LD only from a visible "Questions people ask" section.
- Charts: CSS bars and a data table in the static HTML; Recharts loads lazily when the chart is near the viewport. Palette validated with the dataviz validator.
- Mermaid: source text in the static HTML; mermaid.js loads lazily and draws an SVG (strict security level, follows the theme).
- Search: Pagefind indexes `[data-pagefind-body]` after the build into `out/pagefind`.

## Ads and consent

- `HubAdsProvider` passes `enabled=false` and `autoAds=false` on posts with `sensitive: true`, and the post view omits the ad slot.
- Ads need `NEXT_PUBLIC_ADS_ENABLED`, `NEXT_PUBLIC_ADSENSE_CLIENT` and `NEXT_PUBLIC_ADSENSE_SLOT_INPAGE` at build time. None are set yet, so no ad markup ships.
- Consent banner and Cloudflare beacon from `@chirag127/consent`; trackers load only after consent.

## Measured on 2026-12-11

- 58 posts, 126 HTML pages, 814 output files, JS max 269.1 KB gzip (budget 300 KB).

## Kit 0.2.0 layout (2026-12-11, kit HEAD 83c9487)

- Vendored: ads 0.2.0, consent 0.2.0, layout 0.2.1, seo 0.2.0. Tarballs come from `oriz-kit/.tarballs/`
  (`../../../oriz-kit/.tarballs/` from this hub inside `oriz-guides/hubs/`). The site uses no AI packages, so oz-ai and ai-settings are not vendored.
- The sidebar collapses to a 56 px rail and peeks a 256 px absolute overlay on hover or keyboard focus. Main does not move.
- Glossary popovers (`.oz-term-pop`) use `display: none` while closed. With `visibility: hidden` they still widened posts to 503 px at a 390 px viewport.
- After the move: 126 HTML pages, 815 output files, JS max 270.6 KB gzip (budget 300 KB).
