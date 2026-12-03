// Çevirici araçları için "1 birimin TL karşılığı" listeleri üretir.
import type { Unit } from "@/components/tools/Converter";
import { FX } from "./instruments";
import { getCrypto, getGoldBoard, getInstrumentQuotes, getTcmb } from "./service";

export async function getFxUnits(): Promise<Unit[]> {
  const [quotes, tcmb] = await Promise.all([getInstrumentQuotes(FX.filter((f) => f.id.endsWith("TRY"))), getTcmb()]);
  const units: Unit[] = [{ code: "TRY", name: "Türk Lirası", tryValue: 1 }];
  const seen = new Set(["TRY"]);
  for (const q of quotes) {
    const code = q.id.slice(0, 3);
    units.push({ code, name: q.name, tryValue: q.price });
    seen.add(code);
  }
  // Canlı kaynakta olmayan para birimleri TCMB döviz satış kurundan eklenir
  for (const r of tcmb?.rates ?? []) {
    if (seen.has(r.code) || r.forexSelling == null) continue;
    units.push({ code: r.code, name: r.name.charAt(0) + r.name.slice(1).toLocaleLowerCase("tr-TR"), tryValue: r.forexSelling / (r.unit || 1) });
    seen.add(r.code);
  }
  return units;
}

export async function getGoldUnits(): Promise<Unit[]> {
  const [board, fx] = await Promise.all([getGoldBoard(), getFxUnits()]);
  const currencies = fx.filter((u) => ["TRY", "USD", "EUR"].includes(u.code)).map((u) => ({ ...u, group: "Para birimi" }));
  const gold = board.items.map((g) => ({ code: g.id.toUpperCase(), name: g.name, tryValue: g.price, group: "Altın" }));
  const extra: Unit[] = [
    { code: "ONS", name: "Ons Altın", tryValue: board.ons?.price != null && board.usdtry?.price != null ? board.ons.price * board.usdtry.price : null, group: "Altın" },
    { code: "GUMUS", name: "Gümüş (gram)", tryValue: board.silverGram.price, group: "Gümüş" },
  ];
  return [...gold, ...extra, ...currencies];
}

export async function getCryptoUnits(): Promise<Unit[]> {
  const [assets, fx] = await Promise.all([getCrypto(50), getFxUnits()]);
  const currencies = fx.filter((u) => ["TRY", "USD", "EUR"].includes(u.code)).map((u) => ({ ...u, group: "Para birimi" }));
  const usdt = currencies.find((c) => c.code === "USD");
  const coins: Unit[] = assets
    .filter((a) => a.priceTry != null)
    .map((a) => ({ code: a.symbol, name: a.name, tryValue: a.priceTry, group: "Kripto" }));
  // Aynı sembolü taşıyan tekrarları ele
  const unique = coins.filter((c, i) => coins.findIndex((x) => x.code === c.code) === i && c.code !== "USD" && c.code !== "TRY" && c.code !== "EUR");
  if (usdt && !unique.some((u) => u.code === "USDT")) unique.push({ code: "USDT", name: "Tether", tryValue: usdt.tryValue, group: "Kripto" });
  return [...unique, ...currencies];
}
