import type { Locale } from './types';

/** Category / type / status labels. Keys come from content/universes/index.json. */
type Labels = Record<string, Record<Locale, string>>;

export const CATEGORY: Labels = {
  antiquity: { en: 'Antiquity', ru: 'Античность', pt: 'Antiguidade', uk: 'Античність' },
  rus: { en: 'Rus', ru: 'Русь', pt: 'Rus', uk: 'Русь' },
  'russian-empire': { en: 'Russian Empire', ru: 'Российская империя', pt: 'Império Russo', uk: 'Російська імперія' },
  ussr: { en: 'USSR', ru: 'СССР', pt: 'URSS', uk: 'СРСР' },
  contemporary: { en: 'Contemporary', ru: 'Новейшее время', pt: 'Época contemporânea', uk: 'Новітній час' },
  'america-britain-japan': {
    en: 'America, Britain, Japan',
    ru: 'Америка, Британия, Япония',
    pt: 'América, Grã-Bretanha, Japão',
    uk: 'Америка, Британія, Японія',
  },
  'fallout-tno-metro': { en: 'Fallout, TNO, Metro', ru: 'Fallout, TNO, Метро', pt: 'Fallout, TNO, Metro', uk: 'Fallout, TNO, Метро' },
  fandoms: {
    en: 'Game of Thrones, Harry Potter, Warcraft',
    ru: 'Игра престолов, Гарри Поттер, Warcraft',
    pt: 'A Guerra dos Tronos, Harry Potter, Warcraft',
    uk: 'Гра престолів, Гаррі Поттер, Warcraft',
  },
};

export const TYPE: Labels = {
  althistory: { en: 'Alternate history', ru: 'Альтернативная история', pt: 'História alternativa', uk: 'Альтернативна історія' },
  fandom: { en: 'Fandom AU', ru: 'Фандомная AU', pt: 'AU de fandom', uk: 'Фандомна AU' },
};

export const STATUS: Labels = {
  Draft: { en: 'Draft', ru: 'Набросок', pt: 'Rascunho', uk: 'Начерк' },
  Active: { en: 'Active', ru: 'В работе', pt: 'Ativo', uk: 'У роботі' },
  Expanded: { en: 'Expanded', ru: 'Развёрнут', pt: 'Expandido', uk: 'Розгорнутий' },
};

export function label(table: Labels, key: string, locale: Locale): string {
  return table[key]?.[locale] || table[key]?.en || key;
}
