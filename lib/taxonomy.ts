export interface SubcategoryDef {
  readonly slug: string;
  readonly name: string;
  readonly summary: string;
}

export interface CategoryDef {
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly subcategories: readonly SubcategoryDef[];
}

export const HUB = {
  slug: 'leisure',
  name: 'Oriz Leisure',
  title: 'Entertainment, hobbies and arts',
  tagline:
    'Evergreen India-first guides on streaming, movies, video games, chess, crafts, collecting, photography, music and design.',
  basePath: '/blog/leisure',
  origin: 'https://oriz.in',
  url: 'https://oriz.in/blog/leisure/',
  repoUrl: 'https://github.com/chirag127/oriz-blog-leisure',
} as const;

export const CATEGORIES: readonly CategoryDef[] = [
  {
    slug: 'movies-tv',
    name: 'Movies, TV and streaming',
    description:
      'OTT plans and prices in India, TRAI TV rules, cinema hall rights, anime, regional cinema and safe viewing guides.',
    subcategories: [
      {
        slug: 'ott-streaming',
        name: 'OTT streaming',
        summary: 'Plans, prices, bundles and quality settings.',
      },
      { slug: 'movies', name: 'Movies', summary: 'Genre guides, watch orders and film literacy.' },
      {
        slug: 'web-series-and-tv',
        name: 'Web series and TV',
        summary: 'Series guides, DTH and cable, and TRAI NTO rules.',
      },
      {
        slug: 'regional-cinema',
        name: 'Regional cinema',
        summary: 'Tamil, Telugu, Malayalam, Kannada, Marathi and Bengali cinema.',
      },
      {
        slug: 'anime-and-manga',
        name: 'Anime and manga',
        summary: 'Legal streaming in India, trackers and dubs.',
      },
      {
        slug: 'cinema-halls',
        name: 'Cinema halls',
        summary: 'Ticket pricing, GST, outside food rulings and accessibility.',
      },
      {
        slug: 'free-and-legal-streaming',
        name: 'Free and legal streaming',
        summary: 'Prasar Bharati, FAST channels and piracy risks.',
      },
    ],
  },
  {
    slug: 'video-games',
    name: 'Video games and esports',
    description:
      'PC, console and mobile gaming costs in India, Steam Deck, esports, gaming law and accessible play.',
    subcategories: [
      { slug: 'pc-gaming', name: 'PC gaming', summary: 'Builds in INR and regional pricing on Steam.' },
      {
        slug: 'console-gaming',
        name: 'Console gaming',
        summary: 'PlayStation, Xbox and Nintendo prices and subscriptions in India.',
      },
      { slug: 'mobile-gaming', name: 'Mobile gaming', summary: 'Performance, thermals and safe settings.' },
      {
        slug: 'handheld-and-linux',
        name: 'Handheld and Linux',
        summary: 'Steam Deck, Proton and grey-import checks.',
      },
      { slug: 'esports', name: 'Esports', summary: 'Tournaments, careers and competitive play.' },
      {
        slug: 'gaming-law-and-safety',
        name: 'Gaming law and safety',
        summary: 'Online Gaming Act 2025, loot boxes, age ratings and parental locks.',
      },
      {
        slug: 'retro-and-emulation',
        name: 'Retro and emulation',
        summary: 'Game preservation and legal boundaries.',
      },
      {
        slug: 'accessible-gaming',
        name: 'Accessible gaming',
        summary: 'Low-vision settings, captions and adaptive controllers.',
      },
    ],
  },
  {
    slug: 'games-and-puzzles',
    name: 'Chess, puzzles and tabletop',
    description:
      'FIDE and AICF chess ratings, sudoku and puzzle contests, speedcubing, board games, card games and quizzing.',
    subcategories: [
      { slug: 'chess', name: 'Chess', summary: 'FIDE and AICF ratings, training and tournaments in India.' },
      { slug: 'puzzles', name: 'Puzzles', summary: 'Sudoku, crosswords, cryptics and logic puzzles.' },
      { slug: 'speedcubing', name: 'Speedcubing', summary: 'Beginner methods, cubes and WCA rules.' },
      {
        slug: 'board-games',
        name: 'Board games',
        summary: 'Picks, prices, import duty and board-game cafes.',
      },
      {
        slug: 'tabletop-rpg',
        name: 'Tabletop RPGs',
        summary: 'D&D, Pathfinder, virtual tabletops and starter kits.',
      },
      {
        slug: 'card-games',
        name: 'Card games',
        summary: 'Classic rules and social play versus money play.',
      },
      {
        slug: 'quizzing-and-trivia',
        name: 'Quizzing and trivia',
        summary: 'Quiz clubs, practice and the Indian quiz circuit.',
      },
    ],
  },
  {
    slug: 'crafts',
    name: 'Crafts and making',
    description:
      'Needlecrafts, pottery, paper crafts, painting, traditional Indian crafts, resin safety and selling handmade work.',
    subcategories: [
      {
        slug: 'knitting-and-crochet',
        name: 'Knitting and crochet',
        summary: 'Hook and needle sizes (India, US, UK) and yarn weights.',
      },
      {
        slug: 'sewing-and-embroidery',
        name: 'Sewing and embroidery',
        summary: 'Stitches, fabrics and starter setups.',
      },
      { slug: 'pottery-and-clay', name: 'Pottery and clay', summary: 'Studios, kilns and glaze safety.' },
      {
        slug: 'paper-crafts-and-journaling',
        name: 'Paper crafts and journaling',
        summary: 'Bookbinding, paper GSM and stationery.',
      },
      {
        slug: 'painting-and-drawing',
        name: 'Painting and drawing',
        summary: 'Watercolour, acrylic and sketching basics.',
      },
      {
        slug: 'indian-traditional-crafts',
        name: 'Indian traditional crafts',
        summary: 'Madhubani, block printing and GI registry crafts.',
      },
      {
        slug: 'resin-and-3d-printing',
        name: 'Resin and 3D printing',
        summary: 'Ventilation, PPE, curing safety and costs.',
      },
      {
        slug: 'selling-handmade',
        name: 'Selling handmade',
        summary: 'Pricing, packing and shipping handmade items.',
      },
    ],
  },
  {
    slug: 'collecting-and-hobbies',
    name: 'Collecting and niche hobbies',
    description:
      'Coins and notes, stamps and philately, stargazing, birding, amateur radio licences and electronics making.',
    subcategories: [
      {
        slug: 'coins-and-notes',
        name: 'Coins and notes',
        summary: 'RBI rules, antiquities law and safe storage.',
      },
      {
        slug: 'stamps-and-philately',
        name: 'Stamps and philately',
        summary: 'India Post Philatelic Deposit Account and grading.',
      },
      {
        slug: 'collectibles-and-grading',
        name: 'Collectibles and grading',
        summary: 'Cards, figures, humid-weather storage and resale.',
      },
      {
        slug: 'astronomy-and-stargazing',
        name: 'Astronomy and stargazing',
        summary: 'Dark-sky sites, binoculars and telescopes.',
      },
      {
        slug: 'birding-and-nature',
        name: 'Birding and nature',
        summary: 'eBird, iNaturalist and ethical wildlife watching.',
      },
      { slug: 'ham-radio', name: 'Ham radio', summary: 'ASOC exam, wireless rules and beginner gear.' },
      {
        slug: 'electronics-and-maker',
        name: 'Electronics and maker',
        summary: 'Arduino, ESP32 and soldering safety.',
      },
    ],
  },
  {
    slug: 'photography',
    name: 'Photography and video',
    description:
      'Cameras and used gear, phone photography, exposure in Indian light, free RAW editing, drones and photo rights.',
    subcategories: [
      {
        slug: 'cameras-and-gear',
        name: 'Cameras and gear',
        summary: 'Buying guides, used gear and lens fungus checks.',
      },
      {
        slug: 'phone-photography',
        name: 'Phone photography',
        summary: 'Computational photography and manual controls.',
      },
      {
        slug: 'techniques',
        name: 'Techniques',
        summary: 'Exposure, composition, lighting and night shots.',
      },
      {
        slug: 'editing-and-raw',
        name: 'Editing and RAW',
        summary: 'darktable, RawTherapee, colour management and formats.',
      },
      {
        slug: 'video-and-filmmaking',
        name: 'Video and filmmaking',
        summary: 'Free editors, codecs and export settings.',
      },
      { slug: 'drones', name: 'Drones', summary: 'Digital Sky zones, UIN registration and pilot rules.' },
      {
        slug: 'film-photography',
        name: 'Film photography',
        summary: 'Film stocks in INR, labs and home developing.',
      },
      {
        slug: 'photo-rights-and-ai',
        name: 'Photo rights and AI',
        summary: 'Consent, monument rules, C2PA and AI copyright.',
      },
    ],
  },
  {
    slug: 'music',
    name: 'Music and audio',
    description:
      'Learning instruments and singing, Indian classical basics, headphones and safe listening, streaming plans and rights.',
    subcategories: [
      {
        slug: 'learning-instruments',
        name: 'Learning instruments',
        summary: 'Guitar, ukulele, keyboard, singing and practice plans.',
      },
      {
        slug: 'indian-classical',
        name: 'Indian classical',
        summary: 'Raga and tala explained for beginners.',
      },
      { slug: 'music-theory', name: 'Music theory', summary: 'Scales, chords, keys and transposing.' },
      {
        slug: 'home-studio-and-production',
        name: 'Home studio and production',
        summary: 'Audio interfaces, mics, room treatment and free DAWs.',
      },
      {
        slug: 'headphones-and-audio',
        name: 'Headphones and audio',
        summary: 'IEMs, DACs, measurements and safe listening limits.',
      },
      {
        slug: 'music-streaming-and-podcasts',
        name: 'Music streaming and podcasts',
        summary: 'Spotify, JioSaavn, Apple Music and YouTube Music in INR.',
      },
      {
        slug: 'music-rights-and-releasing',
        name: 'Music rights and releasing',
        summary: 'IPRS, PPL, cover songs, distributors and ISRC.',
      },
    ],
  },
  {
    slug: 'design-and-art',
    name: 'Design and digital art',
    description:
      'Colour spaces and contrast, Indian typography, free design tools, print specs, data diagrams and design rights.',
    subcategories: [
      { slug: 'colour', name: 'Colour', summary: 'Colour spaces, palettes, OKLCH and print CMYK.' },
      {
        slug: 'typography-and-fonts',
        name: 'Typography and fonts',
        summary: 'Indian script fonts, pairing and OFL licensing.',
      },
      {
        slug: 'graphic-design-tools',
        name: 'Graphic design tools',
        summary: 'Figma, Penpot, Inkscape and Canva compared.',
      },
      {
        slug: 'print-and-posters',
        name: 'Print and posters',
        summary: 'ISO paper sizes, bleed, invites and QR codes.',
      },
      {
        slug: 'information-design',
        name: 'Information design',
        summary: 'Diagrams, charts and colour-blind-safe palettes.',
      },
      {
        slug: 'digital-art-and-illustration',
        name: 'Digital art and illustration',
        summary: 'Drawing tablets, Krita and illustration workflows.',
      },
      {
        slug: 'design-rights',
        name: 'Design rights',
        summary: 'Designs Act 2000, logos and AI art copyright in India.',
      },
    ],
  },
];

const CATEGORY_MAP = new Map<string, CategoryDef>(CATEGORIES.map((c) => [c.slug, c]));

export function getCategory(slug: string): CategoryDef | undefined {
  return CATEGORY_MAP.get(slug);
}

export function getSubcategory(categorySlug: string, subSlug: string): SubcategoryDef | undefined {
  return CATEGORY_MAP.get(categorySlug)?.subcategories.find((s) => s.slug === subSlug);
}

export function isCategorySlug(slug: string): boolean {
  return CATEGORY_MAP.has(slug);
}

/** App-relative href (Next.js adds basePath `/blog/leisure` automatically in `<Link>`). */
export function categoryHref(categorySlug: string, page = 1): string {
  return page <= 1 ? `/${categorySlug}/` : `/${categorySlug}/page/${page}/`;
}

/** App-relative href for a subcategory listing. */
export function subcategoryHref(categorySlug: string, subSlug: string, page = 1): string {
  return page <= 1 ? `/${categorySlug}/${subSlug}/` : `/${categorySlug}/${subSlug}/page/${page}/`;
}

/** App-relative flat href for a post. */
export function postHref(slug: string): string {
  return `/${slug}/`;
}

export function hubPageHref(page = 1): string {
  return page <= 1 ? '/' : `/page/${page}/`;
}
