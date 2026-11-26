import fs from 'fs';
import path from 'path';
import { parseMarkdown, type ParsedDoc } from './markdown';
import { loadShard, localizeFromShard, lookupString, TARGETS, type Shard, type Target } from './translate';
import type { BlockNode, Locale, UniverseDetail, UniverseMeta } from './types';

/**
 * Universes come from markdown in content/universes/ (imported from the
 * Althistory archive by scripts/sync-archive.mjs). Everything is read at build
 * time from disk — no network.
 */

const CONTENT_DIR = path.join(process.cwd(), 'content', 'universes');

export interface IndexEntry {
  slug: string;
  name: string;
  summary: string;
  category: string;
  type: string;
  status: string;
  featured: boolean;
  variant: boolean;
  source: string;
  updated: string;
  bytes: number;
}

export interface Loaded {
  entry: IndexEntry;
  ru: ParsedDoc;
  hand: Partial<Record<Target, ParsedDoc>>;
  shard: Shard;
}

/** Stable hue (0–359) from a slug so each world keeps the same cover colour. */
export function hueFromSlug(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) % 360;
  return h;
}

let _all: Loaded[] | null = null;

export function loadAll(): Loaded[] {
  if (_all) return _all;
  const entries: IndexEntry[] = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'index.json'), 'utf8'));
  _all = entries.map((entry) => {
    const dir = path.join(CONTENT_DIR, entry.slug);
    const ru = parseMarkdown(fs.readFileSync(path.join(dir, 'ru.md'), 'utf8'));
    const hand: Loaded['hand'] = {};
    for (const lang of TARGETS) {
      const p = path.join(dir, `${lang}.md`);
      if (fs.existsSync(p)) hand[lang] = parseMarkdown(fs.readFileSync(p, 'utf8'));
    }
    return { entry, ru, hand, shard: loadShard(entry.slug) };
  });
  return _all;
}

let _site: Shard | null = null;
const siteShard = () => (_site ??= loadShard('_site'));

const _bodies = new Map<string, Partial<Record<Locale, BlockNode[]>>>();

/** Body per locale: hand translation › complete machine translation › (absent → RU fallback). */
function bodiesOf(l: Loaded): Partial<Record<Locale, BlockNode[]>> {
  const hit = _bodies.get(l.entry.slug);
  if (hit) return hit;
  const out: Partial<Record<Locale, BlockNode[]>> = { ru: l.ru.body };
  for (const lang of TARGETS) {
    const body = l.hand[lang]?.body ?? localizeFromShard(l.ru.body, l.shard, lang);
    if (body) out[lang] = body;
  }
  _bodies.set(l.entry.slug, out);
  return out;
}

function toMeta(l: Loaded): UniverseMeta {
  const { entry } = l;
  const site = siteShard();
  const nameByLocale = { ru: entry.name } as Record<Locale, string>;
  const summaryByLocale = { ru: entry.summary } as Record<Locale, string>;
  for (const lang of TARGETS) {
    nameByLocale[lang] = l.hand[lang]?.title || lookupString(site, lang, entry.name);
    summaryByLocale[lang] = lookupString(site, lang, entry.summary);
  }
  const available = bodiesOf(l);
  return {
    id: entry.slug,
    slug: entry.slug,
    name: entry.name,
    status: entry.status,
    type: entry.type,
    era: entry.category,
    region: [],
    tags: [],
    languages: (['ru', 'en', 'uk', 'pt'] as Locale[]).filter((x) => available[x]).map((x) => x.toUpperCase()),
    featured: entry.featured,
    cover: undefined,
    lastUpdated: entry.updated,
    hue: hueFromSlug(entry.slug),
    summary: entry.summary,
    pod: '',
    nameByLocale,
    summaryByLocale,
  };
}

export async function getUniverses(): Promise<UniverseMeta[]> {
  return loadAll().map(toMeta);
}

export async function getAllSlugs(): Promise<string[]> {
  return loadAll().map((l) => l.entry.slug);
}

export async function getUniverseBySlug(slug: string): Promise<UniverseDetail | null> {
  const l = loadAll().find((x) => x.entry.slug === slug);
  if (!l) return null;
  return { ...toMeta(l), bodyByLocale: bodiesOf(l) };
}
