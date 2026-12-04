import { test } from "node:test";
import assert from "node:assert/strict";
import rates from "../content/resmi-oranlar.json" with { type: "json" };
import { gelirVergisi, hizmetSuresi, ihbarHafta, kidemTavani, maasHesapla, tazminatHesapla, type PayrollParams } from "../src/lib/payroll.ts";

const R = rates as any;
const P: PayrollParams = {
  dilimler: R.gelirVergisi.dilimler,
  pekAlt: R.sgk.pekAlt,
  pekUst: R.sgk.pekUst,
  isciSgk: R.sgk.isciSgk,
  isciIssizlik: R.sgk.isciIssizlik,
  isverenSgk: R.sgk.isverenSgk.imalatDisi,
  isverenIssizlik: R.sgk.isverenIssizlik,
  damgaBinde: R.damgaVergisi.oranBinde,
  asgariBrut: R.asgariUcret.brut,
};
const near = (a: number, b: number, tol = 0.02) => assert.ok(Math.abs(a - b) <= tol, `${a} ≈ ${b}`);

test("gelir vergisi tarifesi: tebliğdeki sabit tutarlar", () => {
  near(gelirVergisi(400000, P.dilimler), 70500);
  near(gelirVergisi(1500000, P.dilimler), 367500);
  near(gelirVergisi(5300000, P.dilimler), 1697500);
  assert.equal(gelirVergisi(0, P.dilimler), 0);
});

test("asgari ücretli: her ay net asgari ücret, vergi ve damga sıfır", () => {
  const r = maasHesapla(33030, "brut", P)!;
  for (const a of r.aylar) {
    near(a.net, R.asgariUcret.net);
    assert.equal(a.gelirVergisi, 0);
    assert.equal(a.damga, 0);
  }
});

test("50.000 TL brüt, ocak bordrosu", () => {
  const a = maasHesapla(50000, "brut", P)!.aylar[0];
  near(a.sgk, 7000);
  near(a.issizlik, 500);
  near(a.hesaplananVergi, 6375);
  near(a.vergiIstisnasi, 4211.33);
  near(a.damga, 128.8);
  near(a.net, 40207.53, 0.03);
  near(a.maliyet, 50000 * (1 + 0.2175), 0.01);
});

test("SGK tavanı aşılınca prim tavandan kesilir", () => {
  const a = maasHesapla(400000, "brut", P)!.aylar[0];
  near(a.sgk, 297270 * 0.14);
});

test("netten brüte: bulunan brütün neti istenen nettir", () => {
  const r = maasHesapla(60000, "net", P)!;
  for (const a of r.aylar) near(a.net, 60000, 0.02);
  assert.ok(r.aylar[11].brut > r.aylar[0].brut, "dilim yükseldikçe gereken brüt artar");
});

test("hizmet süresi ve ihbar süresi", () => {
  assert.deepEqual(hizmetSuresi("2020-01-01", "2026-12-31"), { yil: 7, ay: 0, gun: 0, toplamGun: 2557 });
  assert.equal(hizmetSuresi("2026-05-02", "2026-01-01"), null);
  const k = R.ihbarSureleri.kademeler;
  assert.equal(ihbarHafta(5, k), 2);
  assert.equal(ihbarHafta(12, k), 4);
  assert.equal(ihbarHafta(24, k), 6);
  assert.equal(ihbarHafta(84, k), 8);
});

test("kıdem tavanı çıkış tarihine göre seçilir", () => {
  assert.equal(kidemTavani("2026-03-15", R.kidemTavani.donemler), 64948.77);
  assert.equal(kidemTavani("2026-12-04", R.kidemTavani.donemler), 73729.87);
  assert.equal(kidemTavani("2025-12-31", R.kidemTavani.donemler), null);
});

test("tazminat: 7 yıl, 50.000 TL brüt", () => {
  const o = { donemler: R.kidemTavani.donemler, ihbar: R.ihbarSureleri.kademeler, dilimler: P.dilimler, damgaBinde: P.damgaBinde };
  const r = tazminatHesapla({ giris: "2020-01-01", cikis: "2026-12-31", brut: 50000, ihbar: true }, o)!;
  near(r.kidemBrut, 350000);
  near(r.kidemDamga, 2656.5);
  assert.equal(r.ihbarHafta, 8);
  near(r.ihbarBrut, 93333.33);
  // Tavan aşan ücret
  const t = tazminatHesapla({ giris: "2020-01-01", cikis: "2026-12-31", brut: 100000, ihbar: false }, o)!;
  assert.ok(t.tavanUygulandi);
  near(t.kidemBrut, 73729.87 * 7);
  assert.equal(t.ihbarBrut, 0);
  // Bir yıldan az: kıdem yok
  const z = tazminatHesapla({ giris: "2026-03-01", cikis: "2026-12-01", brut: 50000, ihbar: true }, o)!;
  assert.equal(z.kidemHakki, false);
  assert.equal(z.kidemBrut, 0);
  assert.equal(z.ihbarHafta, 4);
});
