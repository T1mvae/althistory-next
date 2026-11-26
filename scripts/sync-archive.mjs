#!/usr/bin/env node
/**
 * Import universes from the local worldbuilding archive into content/.
 *
 *   node scripts/sync-archive.mjs            # archive = ../Althistory (next to this repo)
 *   ALTHISTORY_DIR=/path node scripts/sync-archive.mjs
 *
 * Reads `_Указатель вселенных.md` (the archive's own index), takes each
 * world's canonical file (История.md, or канон.md for skill-managed worlds),
 * appends its Хронология.md as a section, and writes
 *   content/universes/<slug>/ru.md
 *   content/universes/index.json
 * Hand-made translations (en.md / uk.md / pt.md) are never touched.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARCHIVE = path.resolve(process.env.ALTHISTORY_DIR || path.join(ROOT, '..', 'Althistory'));
const OUT = path.join(ROOT, 'content', 'universes');

// Index section heading → category key (labels live in lib/taxonomy.ts).
const CATEGORIES = {
  'Античность': 'antiquity',
  'Русь': 'rus',
  'Российская империя': 'russian-empire',
  'СССР': 'ussr',
  'Новейшее время': 'contemporary',
  'Америка, Британия, Япония': 'america-britain-japan',
  'Fallout, TNO, Метро': 'fallout-tno-metro',
  'Игра престолов, Гарри Поттер, Warcraft': 'fandoms',
};
const FANDOM = new Set(['fallout-tno-metro', 'fandoms']);

// Keep the URLs the site already had for worlds that existed in Notion.
const SLUGS = {
  'ЕСФ - полный канон': 'eurasian-soviet-federation',
  'Словенское царство': 'slovenian-tsardom',
  'TNO — РНЦ': 'rnc-tno',
  'Fallout — Империя Нового Рима': 'new-rome-empire',
  'Fallout — СССР': 'fallout-ussr',
  'Fallout — Пепельная Звезда': 'ashen-star',
  'Заморье': 'overseas-rus',
  'Гиперборея': 'hyperborea',
  'Первая Мировая Другие Союзники': 'ww1-other-allies',
  'Исламская Япония': 'islamic-japan',
  'Мегали-идея': 'megali-idea',
  'Мир выжившего Делосского Союза': 'delian-league',
  'Трёхглавый орёл': 'three-headed-eagle',
  'Победа декабристов': 'decembrists-victorious',
  'Выжившая Македонская империя': 'seleucid-macedonian-empire',
  'Работающие ритуалы': 'ritual-world',
  'Уния Литвы и Москвы': 'russo-lithuanian-union',
  'Хельсинки 1991': 'soviet-federation-ryzhkov',
  'Всадники на медведях и волках': 'velesia',
  'Умеренные реформы Петра I': 'peters-legitimate-heir',
  'Warcraft — AU/Портал открыл не Медив': 'alternate-azeroth',
  'Гарри Поттер — альтернатива': 'harry-potter-alternative',
};

// The ten flagship worlds: shown first, featured, translated by hand.
const FEATURED = [
  'eurasian-soviet-federation',
  'slovenian-tsardom',
  'rnc-tno',
  'new-rome-empire',
  'overseas-rus',
  'hyperborea',
  'ww1-other-allies',
  'islamic-japan',
  'megali-idea',
  'delian-league',
];

const TR = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k',
  л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts',
  ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', і: 'i', ї: 'yi', є: 'ye', ґ: 'g',
};
function slugify(s) {
  return s
    .toLowerCase()
    .split('')
    .map((c) => (c in TR ? TR[c] : c))
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

const read = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

/** Drop a leading H1 line (and blank lines after it). */
function stripH1(md) {
  return md.replace(/^\s*# [^\n]*\n+/, '');
}
/** Push every ATX heading one level deeper (## → ###). */
function demote(md) {
  return md.replace(/^(#{1,5}) /gm, '#$1 ');
}

function parseIndex(text) {
  const worlds = [];
  let category = null;
  let parent = '';
  for (const line of text.split('\n')) {
    const h = line.match(/^## (.+?)\s*$/);
    if (h) {
      category = CATEGORIES[h[1]] || null;
      continue;
    }
    if (!category) continue;
    const row = line.match(/^\|\s*(↳\s*)?\[([^\]]+)\]\(([^)]+)\)\s*\|\s*(.*?)\s*\|\s*$/);
    if (!row) continue;
    const [, sub, rawName, href, gist] = row;
    const rel = decodeURIComponent(href);
    // Give sub-variants and fandom AU sub-folders a self-explanatory title.
    let name = rawName.trim();
    const parts = path.dirname(rel).split('/');
    if (sub && /^(Версия|Умеренный вариант|Партия)/.test(name)) name = `${parent}: ${name}`;
    else if (!sub && parts.length === 2 && parts[0].endsWith('— AU')) name = `${parts[0].replace(/\s*— AU$/, '')}: ${name}`;
    if (!sub) parent = name;
    let summary = gist.trim();
    const draft = /\*\*Набросок\.?\*\*/.test(summary);
    summary = summary
      .replace(/\*\*Набросок\.?\*\*\s*/g, '')
      .replace(/\s*Ведётся по скиллу:.*$/, '')
      .replace(/`/g, '')
      .trim();
    worlds.push({ name, rel, summary, category, draft, variant: !!sub });
  }
  return worlds;
}

function build() {
  const indexPath = path.join(ARCHIVE, '_Указатель вселенных.md');
  if (!fs.existsSync(indexPath)) {
    console.error(`Archive index not found: ${indexPath}`);
    process.exit(1);
  }
  const worlds = parseIndex(read(indexPath));
  fs.mkdirSync(OUT, { recursive: true });

  const entries = [];
  const seen = new Set();
  for (const w of worlds) {
    const file = path.join(ARCHIVE, w.rel);
    if (!fs.existsSync(file)) {
      console.warn(`  ⚠ missing: ${w.rel}`);
      continue;
    }
    const dirRel = path.dirname(w.rel);
    let slug = SLUGS[dirRel] || slugify(dirRel.split('/').join(' '));
    while (seen.has(slug)) slug += '-2';
    seen.add(slug);

    let body = `# ${w.name}\n\n${stripH1(read(file)).trim()}\n`;
    const chrono = path.join(path.dirname(file), 'Хронология.md');
    if (path.basename(file) === 'История.md' && fs.existsSync(chrono)) {
      body += `\n## Хронология\n\n${demote(stripH1(read(chrono))).trim()}\n`;
    }

    const dir = path.join(OUT, slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'ru.md'), body);

    const bytes = Buffer.byteLength(body);
    entries.push({
      slug,
      name: w.name,
      summary: w.summary,
      category: w.category,
      type: FANDOM.has(w.category) ? 'fandom' : 'althistory',
      status: w.draft ? 'Draft' : bytes > 100_000 ? 'Expanded' : 'Active',
      featured: FEATURED.includes(slug),
      variant: w.variant,
      source: w.rel,
      updated: fs.statSync(file).mtime.toISOString(),
      bytes,
    });
  }

  // Featured first (in the order above), then by index order.
  entries.sort((a, b) => {
    const fa = FEATURED.indexOf(a.slug), fb = FEATURED.indexOf(b.slug);
    if (fa !== -1 || fb !== -1) return (fa === -1 ? 99 : fa) - (fb === -1 ? 99 : fb);
    return 0;
  });

  const stale = fs
    .readdirSync(OUT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !seen.has(d.name))
    .map((d) => d.name);

  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(entries, null, 2) + '\n');
  const total = entries.reduce((n, e) => n + e.bytes, 0);
  console.log(`✓ ${entries.length} universes → content/universes (${(total / 1024 / 1024).toFixed(1)} MB)`);
  console.log(`  featured: ${entries.filter((e) => e.featured).length}, drafts: ${entries.filter((e) => e.status === 'Draft').length}`);
  if (stale.length) console.log(`  ⚠ folders no longer in the archive index (left as-is): ${stale.join(', ')}`);
}

build();
