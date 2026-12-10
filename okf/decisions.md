---
type: Policy
description: Content decisions for the leisure hub, from grill rounds 20 and 21 (2026-12-10 and 2026-12-11).
tags: [blog, leisure, taxonomy, migration, ymyl]
generated: { by: claude-code, at: 2026-12-11 }
---

# Leisure hub decisions

## Taxonomy

Hub `leisure`, "Entertainment, hobbies and arts". Not YMYL as a hub; individual posts set `ymyl: true` where they touch law or health.
8 categories (short slugs accepted in round 20):

- `movies-tv`: ott-streaming, movies, web-series-and-tv, regional-cinema, anime-and-manga, cinema-halls, free-and-legal-streaming
- `video-games`: pc-gaming, console-gaming, mobile-gaming, handheld-and-linux, esports, gaming-law-and-safety, retro-and-emulation, accessible-gaming
- `games-and-puzzles`: chess, puzzles, speedcubing, board-games, tabletop-rpg, card-games, quizzing-and-trivia
- `crafts`: knitting-and-crochet, sewing-and-embroidery, pottery-and-clay, paper-crafts-and-journaling, painting-and-drawing, indian-traditional-crafts, resin-and-3d-printing, selling-handmade
- `collecting-and-hobbies`: coins-and-notes, stamps-and-philately, collectibles-and-grading, astronomy-and-stargazing, birding-and-nature, ham-radio, electronics-and-maker
- `photography`: cameras-and-gear, phone-photography, techniques, editing-and-raw, video-and-filmmaking, drones, film-photography, photo-rights-and-ai
- `music`: learning-instruments, indian-classical, music-theory, home-studio-and-production, headphones-and-audio, music-streaming-and-podcasts, music-rights-and-releasing
- `design-and-art`: colour, typography-and-fonts, graphic-design-tools, print-and-posters, information-design, digital-art-and-illustration, design-rights

Evergreen only: no film reviews, box office or celebrity news. Sports performance lives in Health; events and tickets live in Travel.

## Frontmatter contract

`title, description, slug, hub, category, subcategory, tags, type (pillar|supporting), tldr, author, published, updated, lastChecked, ymyl, sensitive, sources`.
`sensitive: true` turns ads off on that page. TL;DR is written by Claude Code at authoring time; no AI calls in CI.

## Migration

- Owner rule (round 21): rewrite and merge everything; delete nothing before it is migrated; no topic banned.
- Leisure owns 32 old blog posts in `oriz-site/content/blog/`: `100-best-teen-dramas` (11), `impress-with-songs` (10), `suicide-in-cinema` (11). All 32 are merged into one supporting post per series. No library article maps to this hub; `design-accessibility/color-and-contrast` stays with Tech.
- The old suicide series is rewritten without any method detail (WHO 2023 media guidance), with Tele-MANAS 14416 and 112, and set `sensitive: true` and `ymyl: true`.
- Old URLs need 301 redirects to the new slugs; the Finalize stage owns routing.

## Open items

- Pillars still needed for the other 7 categories (gaming, chess, crafts, collecting, photography, music, design).
- Prices on the OTT pillar need a re-check each quarter.
