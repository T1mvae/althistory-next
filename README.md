# AltHistory — worldbuilding archive site

Static Next.js site for the AltHistory archive, published on GitHub Pages:
**https://t1mvae.github.io/althistory-next/** — in English, Russian, Ukrainian and Portuguese.

The content comes from the local worldbuilding archive (`../Althistory`, the folder next to this repo).
No CMS, no network during the build.

```
../Althistory/                    ← where the worlds are written (История.md, Хронология.md, канон.md)
   │  npm run sync
   ▼
content/universes/<slug>/ru.md    ← canonical text + chronology, one folder per world
content/universes/<slug>/en.md    ← hand translations (optional, win over machine ones)
content/universes/index.json      ← names, summaries, categories, statuses, featured flags
content/translations/<slug>.json  ← machine translations, filled a little every day
   │  npm run build
   ▼
out/  → GitHub Pages
```

## Everyday workflow

```bash
npm run sync      # re-import worlds from ../Althistory (after editing the archive)
git add content && git commit -m "Update worlds" && git push   # → site rebuilds in ~2 min
```

`sync` reads `_Указатель вселенных.md` — the archive's own index — so a new world appears on the site once it has
a row there. For each world it takes the file the index links to (`История.md`, or `канон.md` for worlds kept with
the canon/draft method) and appends `Хронология.md` as a section. Hand translations are never overwritten.

Settings live at the top of `scripts/sync-archive.mjs`: the ten **featured** worlds and stable URLs (slugs).

## Languages

- UI, the case study and the ten featured worlds are translated by hand (`en.md` / `uk.md` / `pt.md`).
- Everything else is machine-translated with DeepL by `npm run translate`, which runs in CI before every build.
  It spends at most `TRANSLATE_BUDGET` characters per run (default 32 000 ≈ the 1M/month free plan) and never gets
  closer than 15 000 characters to the monthly limit. Order: names and summaries → full texts in EN → UK → PT.
  Results are committed back to `content/translations/`, so nothing is lost between runs.
- A page is shown in a language only when it is translated **completely**; until then visitors see the Russian
  original with a short note. If a world's Russian text changes, only the changed paragraphs are re-translated.
- After editing a featured world in the archive, its hand translation is **not** updated automatically — re-translate
  it or delete the stale `<lang>.md` so the machine translation takes over.

## Local development

Requires Node 18.17+ (on this Mac: `export PATH="/opt/homebrew/opt/node@22/bin:$PATH"`).

```bash
npm install
npm run dev                                   # http://localhost:3000
BUILD_TARGET=export npm run build             # exact static build that CI deploys (→ out/)
DEEPL_API_KEY=… npm run translate             # run one translation portion locally
```

## Deploy

`.github/workflows/deploy.yml` runs on every push to `main` and daily at 06:00 UTC: translate a portion → commit
new translations → static export → GitHub Pages. Repository secret needed: `DEEPL_API_KEY`.
