import { marked, type Token, type Tokens } from 'marked';
import type { BlockNode, RichSpan } from './types';

/**
 * Markdown → the same serialisable BlockNode tree the renderer
 * (components/NotionBlocks.tsx) already draws. The leading `# Title` is
 * returned separately and not included in the body.
 */

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
const decode = (s: string) => s.replace(/&(amp|lt|gt|quot|#39);/g, (m) => ENTITIES[m] || m);

type Ann = Omit<RichSpan, 'text'>;

function inline(tokens: Token[] | undefined, ann: Ann, out: RichSpan[]) {
  for (const t of tokens || []) {
    switch (t.type) {
      case 'strong':
        inline((t as Tokens.Strong).tokens, { ...ann, bold: true }, out);
        break;
      case 'em':
        inline((t as Tokens.Em).tokens, { ...ann, italic: true }, out);
        break;
      case 'del':
        inline((t as Tokens.Del).tokens, { ...ann, strike: true }, out);
        break;
      case 'link':
        inline((t as Tokens.Link).tokens, { ...ann, href: (t as Tokens.Link).href }, out);
        break;
      case 'codespan':
        out.push({ ...ann, code: true, text: decode((t as Tokens.Codespan).text) });
        break;
      case 'br':
        out.push({ ...ann, text: ' ' });
        break;
      case 'image':
        out.push({ ...ann, text: (t as Tokens.Image).text || '' });
        break;
      case 'html':
        out.push({ ...ann, text: decode(t.raw.replace(/<[^>]*>/g, '')) });
        break;
      default: {
        const x = t as Tokens.Text;
        if (x.tokens && x.tokens.length) inline(x.tokens, ann, out);
        else out.push({ ...ann, text: decode(x.text ?? x.raw ?? '') });
      }
    }
  }
}

const sameAnn = (a: RichSpan, b: RichSpan) =>
  a.bold === b.bold && a.italic === b.italic && a.strike === b.strike &&
  a.underline === b.underline && a.code === b.code && a.href === b.href;

function rich(tokens: Token[] | undefined): RichSpan[] {
  const raw: RichSpan[] = [];
  inline(tokens, {}, raw);
  const merged: RichSpan[] = [];
  for (const s of raw) {
    if (!s.text) continue;
    const last = merged[merged.length - 1];
    if (last && sameAnn(last, s)) last.text += s.text;
    else merged.push({ ...s });
  }
  // Drop undefined keys so the tree stays small when serialised.
  return merged.map((s) => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined)) as RichSpan);
}

function convert(tokens: Token[], ids: { n: number }): BlockNode[] {
  const out: BlockNode[] = [];
  const id = () => `b${++ids.n}`;

  for (const t of tokens) {
    switch (t.type) {
      case 'heading': {
        const h = t as Tokens.Heading;
        out.push({ id: id(), type: h.depth <= 1 ? 'heading_1' : h.depth === 2 ? 'heading_2' : 'heading_3', rich: rich(h.tokens) });
        break;
      }
      case 'paragraph':
        out.push({ id: id(), type: 'paragraph', rich: rich((t as Tokens.Paragraph).tokens) });
        break;
      case 'text': // bare text at block level (inside tight list items)
        out.push({ id: id(), type: 'paragraph', rich: rich((t as Tokens.Text).tokens || [t]) });
        break;
      case 'list': {
        const l = t as Tokens.List;
        for (const item of l.items) {
          const [first, ...rest] = item.tokens;
          const head = first && (first.type === 'text' || first.type === 'paragraph') ? first : null;
          const node: BlockNode = {
            id: id(),
            type: item.task ? 'to_do' : l.ordered ? 'numbered_list_item' : 'bulleted_list_item',
            rich: head ? rich((head as Tokens.Text).tokens || [head]) : [],
          };
          if (item.task) node.checked = !!item.checked;
          const kids = convert(head ? rest : item.tokens, ids);
          if (kids.length) node.children = kids;
          out.push(node);
        }
        break;
      }
      case 'blockquote': {
        const inner = convert((t as Tokens.Blockquote).tokens, ids);
        const head = inner[0]?.type === 'paragraph' ? inner.shift()! : null;
        out.push({ id: id(), type: 'quote', rich: head?.rich || [], ...(inner.length ? { children: inner } : {}) });
        break;
      }
      case 'table': {
        const tb = t as Tokens.Table;
        const rows = [tb.header, ...tb.rows].map((cells) => ({
          id: id(),
          type: 'table_row',
          cells: cells.map((c) => rich(c.tokens)),
        }));
        out.push({ id: id(), type: 'table', tableWidth: tb.header.length, children: rows });
        break;
      }
      case 'hr':
        out.push({ id: id(), type: 'divider' });
        break;
      case 'code': {
        const c = t as Tokens.Code;
        out.push({ id: id(), type: 'code', language: c.lang || '', rich: [{ text: c.text }] });
        break;
      }
      default:
        break; // space, html, def …
    }
  }
  return out;
}

export interface ParsedDoc {
  title: string;
  body: BlockNode[];
}

export function parseMarkdown(md: string): ParsedDoc {
  const tokens = marked.lexer(md.replace(/\r\n/g, '\n'));
  let title = '';
  const firstReal = tokens.findIndex((t) => t.type !== 'space');
  if (firstReal !== -1 && tokens[firstReal].type === 'heading' && (tokens[firstReal] as Tokens.Heading).depth === 1) {
    title = rich((tokens[firstReal] as Tokens.Heading).tokens).map((s) => s.text).join('').trim();
    tokens.splice(firstReal, 1);
  }
  return { title, body: convert(tokens, { n: 0 }) };
}
