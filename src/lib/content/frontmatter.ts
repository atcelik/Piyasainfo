// Basit YAML ön bilgi (frontmatter) çözümleyicisi. Desteklenenler:
//   anahtar: değer | "tırnaklı değer" | [a, b, "c d"] | true/false | sayı
// Bağımlılık gerektirmez; tests/frontmatter.test.ts ile test edilir.

export type FrontmatterValue = string | number | boolean | string[];
export type Parsed = { data: Record<string, FrontmatterValue>; body: string };

function unquote(s: string): string {
  const t = s.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1).replace(/\\"/g, '"');
  }
  return t;
}

function splitList(inner: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quote: string | null = null;
  for (const ch of inner) {
    if (quote) {
      if (ch === quote) quote = null;
      cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === ",") {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map(unquote).filter(Boolean);
}

function parseValue(raw: string): FrontmatterValue {
  const v = raw.trim();
  if (v.startsWith("[") && v.endsWith("]")) return splitList(v.slice(1, -1));
  if (v === "true") return true;
  if (v === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return unquote(v);
}

export function parseFrontmatter(source: string): Parsed {
  const text = source.replace(/^﻿/, "").replace(/\r\n/g, "\n");
  if (!text.startsWith("---\n")) return { data: {}, body: text };
  const end = text.indexOf("\n---", 4);
  if (end === -1) return { data: {}, body: text };
  const head = text.slice(4, end);
  const body = text.slice(end + 4).replace(/^[^\n]*\n/, "");
  const data: Record<string, FrontmatterValue> = {};
  let listKey: string | null = null;
  for (const line of head.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      const arr = (data[listKey] as string[]) ?? [];
      arr.push(unquote(item[1]));
      data[listKey] = arr;
      continue;
    }
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) continue;
    const [, key, rest] = m;
    if (rest === "") {
      listKey = key;
      data[key] = [];
    } else {
      listKey = null;
      data[key] = parseValue(rest);
    }
  }
  return { data, body };
}

/** Ortalama okuma süresi (dakika), dakikada ~200 kelime */
export function readingTime(markdown: string): number {
  const words = markdown.replace(/[#>*_`[\]()-]/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
