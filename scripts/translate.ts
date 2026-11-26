/**
 * Daily machine-translation drip (runs in CI before the build).
 *
 *   DEEPL_API_KEY=… npx tsx scripts/translate.ts
 *   TRANSLATE_BUDGET=32000   characters per run (default ≈ 1M / month)
 *
 * Order: names + summaries of every world (cheap) → full texts, EN for all
 * worlds first, then UK, then PT. Hand translations are skipped. Progress is
 * written to content/translations/*.json after every world, so a run that hits
 * the budget or the monthly DeepL quota simply resumes next time.
 */
import { loadAll } from '../lib/universes';
import {
  TARGETS,
  deeplTranslate,
  deeplUsage,
  keyOf,
  loadShard,
  saveShard,
  segmentsOf,
  stringSegment,
  QuotaExceeded,
  type Shard,
  type Target,
} from '../lib/translate';

const SAFETY = 15_000; // never go closer than this to the monthly DeepL limit
const PER_RUN = Number(process.env.TRANSLATE_BUDGET || 32_000);
const MAX_CHUNK_CHARS = 30_000;
const MAX_CHUNK_ITEMS = 40;

let budget = 0;
let spent = 0;

/** Translate every missing segment for one shard+lang. false → stop the run. */
async function fill(name: string, shard: Shard, lang: Target, segments: string[]): Promise<boolean> {
  const map = (shard[lang] ??= {});
  const missing = [...new Set(segments)].filter((s) => s && map[keyOf(lang, s)] === undefined);
  if (!missing.length) return true;

  let i = 0;
  let dirty = false;
  try {
    while (i < missing.length) {
      const chunk: string[] = [];
      let chars = 0;
      while (i < missing.length && chunk.length < MAX_CHUNK_ITEMS) {
        const len = missing[i].length;
        if (chunk.length && chars + len > MAX_CHUNK_CHARS) break;
        if (chars + len > budget) break;
        chunk.push(missing[i]);
        chars += len;
        i++;
      }
      if (!chunk.length) return false; // budget can't fit the next segment
      const out = await deeplTranslate(chunk, lang);
      chunk.forEach((s, j) => (map[keyOf(lang, s)] = out[j]));
      budget -= chars;
      spent += chars;
      dirty = true;
    }
    return true;
  } catch (e) {
    if (e instanceof QuotaExceeded) {
      console.log('  DeepL monthly quota reached — stopping.');
      return false;
    }
    throw e;
  } finally {
    if (dirty) saveShard(name, shard);
  }
}

async function main() {
  if (!process.env.DEEPL_API_KEY) {
    console.log('translate: no DEEPL_API_KEY — skipping.');
    return;
  }
  const usage = await deeplUsage();
  budget = Math.min(PER_RUN, usage.limit - usage.count - SAFETY);
  console.log(`translate: DeepL ${usage.count.toLocaleString()} / ${usage.limit.toLocaleString()} used; this run: ${Math.max(0, budget).toLocaleString()} chars`);
  if (budget <= 0) return;

  const all = loadAll();
  const report = () => {
    const done = TARGETS.map((lang) => {
      const n = all.filter((l) => {
        if (l.hand[lang]) return true;
        const map = l.shard[lang] || {};
        return segmentsOf(l.ru.body).every((s) => map[keyOf(lang, s)] !== undefined);
      }).length;
      return `${lang.toUpperCase()} ${n}/${all.length}`;
    });
    console.log(`translate: spent ${spent.toLocaleString()} chars · complete worlds: ${done.join(' · ')}`);
  };

  // 1. Names + summaries of every world.
  const site = loadShard('_site');
  for (const lang of TARGETS) {
    const strings = all.flatMap((l) => [
      ...(l.hand[lang]?.title ? [] : [stringSegment(l.entry.name)]),
      stringSegment(l.entry.summary),
    ]);
    if (!(await fill('_site', site, lang, strings))) return report();
  }

  // 2. Full texts: EN for every world, then UK, then PT (index order: featured first).
  for (const lang of TARGETS) {
    for (const l of all) {
      // Featured worlds are translated by hand — never spend DeepL budget on them.
      if (l.hand[lang] || l.entry.featured) continue;
      if (!(await fill(l.entry.slug, l.shard, lang, segmentsOf(l.ru.body)))) return report();
    }
  }
  report();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
