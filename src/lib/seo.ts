import { HUB } from './taxonomy';

/** Resolves a path relative to the Leisure hub (`https://oriz.in/blog/leisure/`). */
export function hubAbsoluteUrl(appRelativePath: string): string {
  const trimmed = appRelativePath.replace(/^\/+/, '');
  return new URL(trimmed, HUB.url).href;
}

export type JsonLdObject = Record<string, unknown>;

export function breadcrumbListJsonLd(items: readonly { name: string; url: string }[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function webSiteJsonLd(): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: HUB.name,
    url: HUB.url,
    description: HUB.tagline,
    inLanguage: 'en-IN',
  };
}

export function articleJsonLd(input: {
  readonly headline: string;
  readonly description: string;
  readonly url: string;
  readonly datePublished: string;
  readonly dateModified: string;
  readonly authorName: string;
}): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.headline,
    description: input.description,
    url: input.url,
    mainEntityOfPage: input.url,
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    inLanguage: 'en-IN',
    author: { '@type': 'Person', name: input.authorName },
    publisher: { '@type': 'Organization', name: 'Oriz', url: 'https://oriz.in/' },
  };
}

export function faqPageJsonLd(faqs: readonly { question: string; answer: string }[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}
