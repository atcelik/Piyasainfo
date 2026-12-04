"use client";

import { useMemo, useState } from "react";
import { tazminatHesapla, type IhbarKademe, type KidemDonemi, type TaxBracket } from "@/lib/payroll";
import { formatNumber, parseTrNumber } from "@/lib/format";

type Props = { donemler: KidemDonemi[]; ihbar: IhbarKademe[]; dilimler: TaxBracket[]; damgaBinde: number; bugun: string };

const tl = (n: number) => `${formatNumber(n, 2)} ₺`;
const inputCls = "num h-12 w-full rounded-xl border border-border bg-surface-2 px-3 font-bold outline-none focus:border-accent";

function Money({ id, label, value, onChange, hint }: { id: string; label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label>
      <div className="relative">
        <input id={id} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} pr-10`} />
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">₺</span>
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function TazminatCalculator({ donemler, ihbar, dilimler, damgaBinde, bugun }: Props) {
  const [giris, setGiris] = useState("2020-03-01");
  const [cikis, setCikis] = useState(bugun);
  const [brut, setBrut] = useState("50.000");
  const [ek, setEk] = useState("0");
  const [ihbarVar, setIhbarVar] = useState(true);
  const [matrah, setMatrah] = useState("0");

  const r = useMemo(
    () =>
      tazminatHesapla(
        { giris, cikis, brut: parseTrNumber(brut), ekOdemeler: parseTrNumber(ek) || 0, ihbar: ihbarVar, yilIciMatrah: parseTrNumber(matrah) || 0 },
        { donemler, ihbar, dilimler, damgaBinde },
      ),
    [giris, cikis, brut, ek, ihbarVar, matrah, donemler, ihbar, dilimler, damgaBinde],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="t-in" className="mb-1.5 block text-sm font-bold">İşe giriş tarihi</label>
            <input id="t-in" type="date" value={giris} onChange={(e) => setGiris(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="t-out" className="mb-1.5 block text-sm font-bold">İşten çıkış tarihi</label>
            <input id="t-out" type="date" value={cikis} onChange={(e) => setCikis(e.target.value)} className={inputCls} />
          </div>
        </div>
        <Money id="t-brut" label="Son aylık brüt ücret" value={brut} onChange={setBrut} />
        <Money id="t-ek" label="Düzenli ek ödemeler (aylık brüt)" value={ek} onChange={setEk} hint="Yemek, yol, düzenli prim gibi her ay ödenen tutarlar. Kıdem ve ihbar bu toplam üzerinden hesaplanır." />
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3">
          <input type="checkbox" checked={ihbarVar} onChange={(e) => setIhbarVar(e.target.checked)} className="mt-1 size-4 accent-[var(--accent)]" />
          <span className="text-sm">
            <span className="font-bold">İhbar tazminatı da hesaplansın</span>
            <span className="block text-muted">İşveren, yasal bildirim süresine uymadan sözleşmeyi feshettiyse ödenir.</span>
          </span>
        </label>
        {ihbarVar && (
          <Money id="t-matrah" label="Bu yıl şimdiye kadarki kümülatif vergi matrahı" value={matrah} onChange={setMatrah} hint="Son bordronuzda yazar. Boş bırakırsanız ihbar tazminatının vergisi ilk dilimden hesaplanır." />
        )}
      </div>

      <div className="rounded-2xl bg-navy p-6 text-navy-fg" aria-live="polite">
        <div className="text-sm font-bold text-navy-muted">Ele geçecek toplam tazminat</div>
        <div className="num mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">{r ? tl(r.toplamNet) : "—"}</div>
        <div className="mt-2 text-sm text-navy-muted">
          {r ? `Çalışma süresi: ${r.sure.yil} yıl ${r.sure.ay} ay ${r.sure.gun} gün` : "Tarihleri ve ücreti kontrol edin"}
        </div>
        {r && (
          <>
            <h3 className="mt-5 border-t border-white/15 pt-4 text-sm font-extrabold">Kıdem tazminatı</h3>
            {r.kidemHakki ? (
              <dl className="mt-2 space-y-1.5 text-sm">
                <Row k="Hesaba esas aylık ücret" v={tl(r.kidemEsas)} />
                {r.tavanUygulandi && <p className="text-xs text-navy-muted">Ücretiniz tavanı aştığı için tavan ({tl(r.tavan!)}) esas alındı.</p>}
                {r.tavan == null && <p className="text-xs text-navy-muted">Bu çıkış tarihi için tavan kayıtlı değil; tavan uygulanmadan hesaplandı.</p>}
                <Row k="Brüt kıdem tazminatı" v={tl(r.kidemBrut)} />
                <Row k={`Damga vergisi (binde ${formatNumber(damgaBinde, 2)})`} v={`− ${tl(r.kidemDamga)}`} />
                <Row k="Net kıdem tazminatı" v={tl(r.kidemNet)} strong />
              </dl>
            ) : (
              <p className="mt-2 text-sm text-navy-muted">Kıdem tazminatı için aynı işverende en az bir yıl çalışmış olmak gerekir.</p>
            )}
            {ihbarVar && (
              <>
                <h3 className="mt-4 border-t border-white/15 pt-4 text-sm font-extrabold">İhbar tazminatı ({r.ihbarHafta} hafta)</h3>
                <dl className="mt-2 space-y-1.5 text-sm">
                  <Row k="Brüt ihbar tazminatı" v={tl(r.ihbarBrut)} />
                  <Row k="Gelir vergisi" v={`− ${tl(r.ihbarGv)}`} />
                  <Row k="Damga vergisi" v={`− ${tl(r.ihbarDamga)}`} />
                  <Row k="Net ihbar tazminatı" v={tl(r.ihbarNet)} strong />
                </dl>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-navy-muted">{k}</dt>
      <dd className={`num ${strong ? "text-base font-extrabold" : "font-bold"}`}>{v}</dd>
    </div>
  );
}
