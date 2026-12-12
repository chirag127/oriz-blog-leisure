export interface TocItem {
  readonly title: string;
  readonly url: string;
  readonly depth: number;
}

export interface FaqItem {
  readonly question: string;
  readonly answer: string;
}
