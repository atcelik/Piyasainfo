// Veri toplayıcının yazdığı anlık görüntü. Toplayıcı (/api/toplayici) sunucuda dakikada bir çalışır;
// sayfalar önce bu dosyayı okur, dosya yoksa veya eskiyse kaynaklara doğrudan gider.
// Böylece ziyaretçi sayısı ne olursa olsun ücretsiz kaynaklara giden istek sayısı sabit kalır.

import fs from "node:fs";
import path from "node:path";
import type { CryptoAsset, Quote, TcmbTable } from "./types";

export type Snapshot = {
  at: number; // yazılma zamanı (ms)
  quotes: Quote[];
  quotesAt: number | null;
  crypto: CryptoAsset[] | null;
  cryptoAt: number | null;
  tcmb: TcmbTable | null;
  tcmbAt: number | null;
};

export const MAX_AGE = { quotes: 3 * 60_000, crypto: 10 * 60_000, tcmb: 12 * 3_600_000 };

export function snapshotPath(): string {
  return process.env.MARKET_SNAPSHOT_PATH || path.join(process.cwd(), ".data", "market.json");
}

let memo: { mtime: number; data: Snapshot } | null = null;

export function readSnapshot(): Snapshot | null {
  try {
    const p = snapshotPath();
    const st = fs.statSync(p);
    if (memo && memo.mtime === st.mtimeMs) return memo.data;
    const data = JSON.parse(fs.readFileSync(p, "utf8")) as Snapshot;
    memo = { mtime: st.mtimeMs, data };
    return data;
  } catch {
    return null;
  }
}

/** Yarım dosya okunmasın diye geçici dosyaya yazıp yeniden adlandırır */
export function writeSnapshot(data: Snapshot): void {
  const p = snapshotPath();
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const tmp = `${p}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data));
  fs.renameSync(tmp, p);
}

export function fresh(at: number | null | undefined, maxAge: number, now = Date.now()): boolean {
  return at != null && now - at <= maxAge;
}

/** İstenen kimliklerin tamamı anlık görüntüde fiyatlı ve tazeyse onları döndürür */
export function quotesFromSnapshot(snap: Snapshot | null, ids: string[], now = Date.now()): Quote[] | null {
  if (!snap || !fresh(snap.quotesAt, MAX_AGE.quotes, now)) return null;
  const map = new Map(snap.quotes.map((q) => [q.id, q]));
  const out: Quote[] = [];
  for (const id of ids) {
    const q = map.get(id);
    if (!q || q.price == null) return null;
    out.push(q);
  }
  return out;
}
