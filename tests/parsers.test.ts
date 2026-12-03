import { test } from "node:test";
import assert from "node:assert/strict";
import { combinePct, computeChange, downsample, parseBinanceTickers, parseTcmbXml, parseYahooChart } from "../src/lib/market/parsers.ts";

test("Yahoo chart yanıtı", () => {
  const json = {
    chart: {
      result: [
        {
          meta: { regularMarketPrice: 105, chartPreviousClose: 100, currency: "TRY", regularMarketTime: 1700000000, regularMarketDayHigh: 106, regularMarketDayLow: 99 },
          timestamp: [1700000000, 1700000300, 1700000600],
          indicators: { quote: [{ close: [101, null, 105], high: [102, null, 106], low: [100, null, 104], open: [100, null, 104] }] },
        },
      ],
    },
  };
  const r = parseYahooChart(json)!;
  assert.equal(r.price, 105);
  assert.equal(r.prevClose, 100);
  assert.equal(r.points.length, 2);
  assert.equal(r.points[0].t, 1700000000 * 1000);
  assert.equal(r.high, 106);
  assert.equal(r.time, 1700000000 * 1000);
  assert.equal(parseYahooChart({ chart: { result: null, error: { code: "Not Found" } } }), null);
});

test("Yahoo: meta fiyatı yoksa son kapanışa düşer", () => {
  const r = parseYahooChart({ chart: { result: [{ meta: { previousClose: 10 }, timestamp: [1, 2], indicators: { quote: [{ close: [9, 11] }] } }] } })!;
  assert.equal(r.price, 11);
  assert.equal(r.prevClose, 10);
});

test("TCMB XML", () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Tarih_Date Tarih="03.12.2026" Date="12/03/2026" Bulten_No="2026/230">
  <Currency CrossOrder="0" Kod="USD" CurrencyCode="USD">
    <Unit>1</Unit><Isim>ABD DOLARI</Isim><CurrencyName>US DOLLAR</CurrencyName>
    <ForexBuying>47.7012</ForexBuying><ForexSelling>47.7871</ForexSelling>
    <BanknoteBuying>47.6678</BanknoteBuying><BanknoteSelling>47.8588</BanknoteSelling>
    <CrossRateUSD/><CrossRateOther/>
  </Currency>
  <Currency CrossOrder="3" Kod="JPY" CurrencyCode="JPY">
    <Unit>100</Unit><Isim>JAPON YENİ</Isim><CurrencyName>JAPENESE YEN</CurrencyName>
    <ForexBuying>30.6612</ForexBuying><ForexSelling>30.8642</ForexSelling>
    <BanknoteBuying></BanknoteBuying><BanknoteSelling></BanknoteSelling>
  </Currency>
</Tarih_Date>`;
  const t = parseTcmbXml(xml)!;
  assert.equal(t.date, "03.12.2026");
  assert.equal(t.bulletin, "2026/230");
  assert.equal(t.rates.length, 2);
  assert.equal(t.rates[0].forexSelling, 47.7871);
  assert.equal(t.rates[1].unit, 100);
  assert.equal(t.rates[1].banknoteBuying, null);
  assert.equal(parseTcmbXml("<html>hata</html>"), null);
});

test("Binance ticker", () => {
  const r = parseBinanceTickers([{ symbol: "BTCUSDT", lastPrice: "92000.5", priceChange: "-500", priceChangePercent: "-0.54", highPrice: "93000", lowPrice: "91000", quoteVolume: "1000000", closeTime: 1700000000000 }]);
  assert.equal(r[0].price, 92000.5);
  assert.equal(r[0].changePct, -0.54);
  assert.deepEqual(parseBinanceTickers({ code: -1121, msg: "Invalid symbol." }), []);
});

test("yardımcılar", () => {
  assert.deepEqual(computeChange(110, 100), { change: 10, changePct: 10 });
  assert.deepEqual(computeChange(110, 0), { change: null, changePct: null });
  assert.ok(Math.abs(combinePct(10, 10)! - 21) < 1e-9);
  assert.equal(combinePct(null, 1), null);
  assert.deepEqual(downsample([1, 2, 3, 4, 5], 3), [1, 3, 5]);
  assert.deepEqual(downsample([1, 2], 5), [1, 2]);
});
