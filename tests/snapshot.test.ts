import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fresh, quotesFromSnapshot, readSnapshot, writeSnapshot, type Snapshot } from "../src/lib/market/snapshot.ts";

const q = (id: string, price: number | null) => ({ id, name: id, label: id, price, change: null, changePct: null, updatedAt: null, source: "t", decimals: 2 }) as any;

test("anlık görüntü: yaz, oku, tazelik", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "snap-"));
  process.env.MARKET_SNAPSHOT_PATH = path.join(dir, "m.json");
  const now = Date.now();
  const s: Snapshot = { at: now, quotes: [q("USDTRY", 47.4), q("EURTRY", null)], quotesAt: now, crypto: null, cryptoAt: null, tcmb: null, tcmbAt: null };
  writeSnapshot(s);
  const r = readSnapshot()!;
  assert.equal(r.quotes[0].price, 47.4);
  assert.deepEqual(quotesFromSnapshot(r, ["USDTRY"])!.map((x) => x.id), ["USDTRY"]);
  assert.equal(quotesFromSnapshot(r, ["USDTRY", "EURTRY"]), null, "fiyatı olmayan kimlik varsa kaynağa gidilir");
  assert.equal(quotesFromSnapshot(r, ["USDTRY"], now + 10 * 60_000), null, "eski görüntü kullanılmaz");
  assert.ok(fresh(now, 1000, now + 500));
  assert.ok(!fresh(null, 1000));
  delete process.env.MARKET_SNAPSHOT_PATH;
});
