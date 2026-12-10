---
okf_version: "0.3"
title: oriz-blog-leisure knowledge
description: Durable notes for the leisure blog hub (entertainment, hobbies and arts) served at oriz.in/blog/leisure/.
license: MIT
---

# oriz-blog-leisure

Content repo for the `leisure` hub, one of the 16 oriz.in blog hubs.

- Content: `content/<category>/<subcategory>/<slug>.mdx`. Post URLs are flat, `/blog/<slug>/`, from the frontmatter `slug`.
- Migration ledger: `migration.json` (every old item this hub owns, with status).
- The site shell (Next.js static export, Worker, CI) lives in this same folder. See [site.md](site.md).

## Notes

| Note | What it covers |
| --- | --- |
| [decisions.md](decisions.md) | Taxonomy, frontmatter contract, migration choices, sensitive pages |
| [site.md](site.md) | Site shell: URLs, build-time rendering, ads and consent, deploy |
