export interface GlossaryEntry {
  readonly term: string;
  readonly definition: string;
}

/**
 * Fallback hub-wide glossary for acronyms and domain terms that appear across Leisure posts.
 * Per-post tables ("## Words you will see on this page" / "## Glossary") take precedence over these.
 */
export const DEFAULT_GLOSSARY: readonly GlossaryEntry[] = [
  {
    term: 'OTT',
    definition:
      'Over-the-top video delivered over the internet rather than cable or satellite TV (for example Netflix, JioHotstar, Prime Video).',
  },
  {
    term: 'SVOD',
    definition:
      'Subscription video on demand: you pay a recurring fee to stream a catalogue without ads or with fewer ads.',
  },
  {
    term: 'AVOD',
    definition:
      'Advertising video on demand: free to watch, paid for by ads shown before or during the video.',
  },
  {
    term: 'DTH',
    definition:
      'Direct-to-home satellite TV received through a small dish, such as DD Free Dish, Tata Play or Airtel Digital TV.',
  },
  {
    term: 'TRAI',
    definition:
      'Telecom Regulatory Authority of India, the regulator that sets base fee caps and channel choice rules for TV.',
  },
  {
    term: 'NCF',
    definition:
      'Network Capacity Fee: the base monthly fee a DTH or cable operator charges to carry channels before channel prices.',
  },
  {
    term: 'FIDE',
    definition:
      'International Chess Federation, the world governing body that issues official chess IDs, ratings and titles.',
  },
  {
    term: 'AICF',
    definition:
      'All India Chess Federation, the national body you register with before playing rated chess events in India.',
  },
  {
    term: 'DGCA',
    definition:
      'Directorate General of Civil Aviation, India’s aviation regulator that enforces the Drone Rules 2021.',
  },
  {
    term: 'UIN',
    definition:
      'Unique Identification Number issued on the Digital Sky portal to register an individual drone in India.',
  },
  {
    term: 'ASOC',
    definition:
      'Amateur Station Operator’s Certificate, the exam and licence needed to operate a ham radio station in India.',
  },
  {
    term: 'IPRS',
    definition:
      'Indian Performing Right Society, which collects royalties for lyricists, composers and music publishers in India.',
  },
  {
    term: 'OKLCH',
    definition:
      'A perceptual colour space (Lightness, Chroma, Hue) where equal steps look evenly spaced to the human eye.',
  },
  {
    term: 'CMYK',
    definition: 'Cyan, Magenta, Yellow and Key (Black): the ink colour model used by commercial printers.',
  },
  {
    term: 'WCA',
    definition:
      'World Cube Association, the international body that governs official speedcubing competitions and records.',
  },
];

/**
 * Extracts `| Term | Meaning |` rows from a "## Words you will see on this page" or "## Glossary" section.
 */
export function extractPostGlossary(markdown: string): GlossaryEntry[] {
  const headingMatch = /^##\s+(?:Words you will see on this page|Glossary)\s*$/im.exec(markdown);
  if (!headingMatch) return [];

  const start = headingMatch.index + headingMatch[0].length;
  const rest = markdown.slice(start);
  const nextHeading = /^##\s+/m.exec(rest);
  const section = nextHeading ? rest.slice(0, nextHeading.index) : rest;

  const entries: GlossaryEntry[] = [];
  const seen = new Set<string>();

  for (const rawLine of section.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line.startsWith('|') || !line.endsWith('|')) continue;
    const cells = line
      .slice(1, -1)
      .split('|')
      .map((cell) => cell.trim());
    if (cells.length < 2) continue;
    const [termRaw, defRaw] = cells;
    if (!termRaw || !defRaw) continue;
    if (/^[-:\s]+$/.test(termRaw) || /^term$/i.test(termRaw)) continue;

    const term = termRaw.replace(/[*_`]/g, '').trim();
    const definition = defRaw
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .trim();
    const key = term.toLowerCase();
    if (term.length < 2 || !definition || seen.has(key)) continue;
    seen.add(key);
    entries.push({ term, definition });
  }

  return entries;
}

/** Merges post-specific glossary entries (priority) with hub defaults. */
export function mergeGlossary(postEntries: readonly GlossaryEntry[]): GlossaryEntry[] {
  const map = new Map<string, GlossaryEntry>();
  for (const entry of DEFAULT_GLOSSARY) {
    map.set(entry.term.toLowerCase(), entry);
  }
  for (const entry of postEntries) {
    map.set(entry.term.toLowerCase(), entry);
  }
  return [...map.values()].sort((a, b) => b.term.length - a.term.length);
}
