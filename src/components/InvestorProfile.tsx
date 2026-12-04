"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "./ui";

const QUESTIONS: { q: string; options: { label: string; score: number }[] }[] = [
  {
    q: "Yatırımınızı ne kadar süre tutmayı planlıyorsunuz?",
    options: [
      { label: "1 yıldan az", score: 0 },
      { label: "1-3 yıl", score: 1 },
      { label: "3 yıldan fazla", score: 2 },
    ],
  },
  {
    q: "Portföyünüz bir ayda %20 değer kaybetse ne yaparsınız?",
    options: [
      { label: "Hepsini satarım", score: 0 },
      { label: "Beklerim", score: 1 },
      { label: "Fırsat görüp alım yaparım", score: 2 },
    ],
  },
  {
    q: "Önceliğiniz hangisi?",
    options: [
      { label: "Anaparamı korumak", score: 0 },
      { label: "Enflasyonun üzerinde getiri", score: 1 },
      { label: "Yüksek getiri, yüksek risk", score: 2 },
    ],
  },
  {
    q: "Yatırım deneyiminiz nasıl?",
    options: [
      { label: "Yeni başlıyorum", score: 0 },
      { label: "Fon ve mevduat kullandım", score: 1 },
      { label: "Hisse, türev veya kripto deneyimim var", score: 2 },
    ],
  },
  {
    q: "Acil durumlar için birikiminiz var mı?",
    options: [
      { label: "Yok", score: 0 },
      { label: "Birkaç aylık", score: 1 },
      { label: "6 aydan fazla", score: 2 },
    ],
  },
];

const PROFILES = [
  { max: 3, name: "Temkinli", desc: "Anaparanın korunması öncelikli. Mevduat, kısa vadeli fonlar ve altın gibi düşük oynaklıklı araçlar profilinize daha yakın olabilir.", href: "/araclar/mevduat-hesaplama" },
  { max: 7, name: "Dengeli", desc: "Getiri ile risk arasında denge arıyorsunuz. Farklı varlık sınıflarına yayılmış bir portföy profilinize daha yakın olabilir.", href: "/blog/reel-getiri-nedir" },
  { max: 10, name: "Atak", desc: "Uzun vadede yüksek getiri için oynaklığı kabul ediyorsunuz. Hisse senetleri ve büyüme odaklı araçlar profilinize daha yakın olabilir.", href: "/blog/bist-100-endeksi-nedir" },
];

export function InvestorProfile() {
  const [answers, setAnswers] = useState<number[]>([]);
  const step = answers.length;
  const done = step >= QUESTIONS.length;
  const score = answers.reduce((a, b) => a + b, 0);
  const profile = PROFILES.find((p) => score <= p.max) ?? PROFILES[PROFILES.length - 1];

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-bold">Yatırımcı Profilim</h2>
        {!done && (
          <span className="num text-xs text-muted">
            {step + 1}/{QUESTIONS.length}
          </span>
        )}
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        <div className="h-full bg-accent transition-all" style={{ width: `${(step / QUESTIONS.length) * 100}%` }} />
      </div>
      {!done ? (
        <div className="mt-4">
          <p className="text-sm font-medium">{QUESTIONS[step].q}</p>
          <div className="mt-3 space-y-2">
            {QUESTIONS[step].options.map((o) => (
              <button
                key={o.label}
                type="button"
                onClick={() => setAnswers((a) => [...a, o.score])}
                className="block w-full rounded-lg border border-border px-3 py-2 text-left text-sm hover:border-accent hover:bg-accent-soft"
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4" aria-live="polite">
          <p className="text-xs text-muted">Profiliniz</p>
          <p className={cn("text-2xl font-extrabold", profile.name === "Atak" ? "text-down" : profile.name === "Dengeli" ? "text-warn" : "text-up")}>{profile.name}</p>
          <p className="mt-2 text-sm text-muted">{profile.desc}</p>
          <div className="mt-4 flex items-center gap-4">
            <Link href={profile.href} className="text-sm font-semibold text-accent hover:underline">
              İlgili içerik →
            </Link>
            <button type="button" onClick={() => setAnswers([])} className="text-sm text-muted hover:text-fg">
              Tekrar başla
            </button>
          </div>
          <p className="mt-4 text-[11px] leading-snug text-muted">Bu anket bilgilendirme amaçlıdır; yasal uygunluk testi veya yatırım tavsiyesi değildir.</p>
        </div>
      )}
    </div>
  );
}
