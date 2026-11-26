export type Locale = 'en' | 'ru' | 'pt' | 'uk';

export const LOCALES: Locale[] = ['en', 'ru', 'pt', 'uk'];
export const DEFAULT_LOCALE: Locale = 'en';

/** The lightweight shape used for cards, grids and filters. */
export interface UniverseMeta {
  id: string;
  slug: string;
  name: string;
  /** Draft | Active | Expanded (labels in lib/taxonomy.ts) */
  status: string;
  /** althistory | fandom */
  type: string;
  /** category key from the archive index (antiquity, rus, ussr, …) */
  era: string;
  region: string[];
  tags: string[];
  /** languages the full text is available in, e.g. ["RU", "EN"] */
  languages: string[];
  featured: boolean;
  cover?: string;
  lastUpdated: string;
  /** stable 0-359 hue derived from the slug, drives the cover gradient */
  hue: number;
  summary: string;
  pod: string;
  /** localized name + summary (RU is the original) */
  nameByLocale?: Record<Locale, string>;
  summaryByLocale?: Record<Locale, string>;
}

/** A single styled span of rich text. */
export interface RichSpan {
  text: string;
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
  underline?: boolean;
  code?: boolean;
  href?: string;
}

/** A serialisable content block (with its children), for rendering. */
export interface BlockNode {
  id: string;
  type: string;
  rich?: RichSpan[];
  children?: BlockNode[];
  imageUrl?: string;
  caption?: RichSpan[];
  language?: string;
  checked?: boolean;
  icon?: string;
  tableWidth?: number;
  cells?: RichSpan[][];
  href?: string;
}

/** A universe page: the full text in every locale it has been translated into
 *  (RU is always present; missing locales fall back to RU on the client). */
export interface UniverseDetail extends UniverseMeta {
  bodyByLocale: Partial<Record<Locale, BlockNode[]>>;
}
