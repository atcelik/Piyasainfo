"use client";

import { useState } from "react";

export function NewsletterForm() {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = String(new FormData(form).get("email") ?? "");
    setState("sending");
    try {
      const res = await fetch("/api/bulten", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      setState(res.ok ? "ok" : "error");
      if (res.ok) form.reset();
    } catch {
      setState("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] bg-accent p-6 text-accent-fg sm:p-7">
      <div className="flex-[1_1_360px]">
        <h2 className="text-[24px] font-extrabold sm:text-[26px]">Güne piyasaları bilerek başla</h2>
        <p className="mt-1 text-[15px] opacity-90">Her sabah günün verileri, değişen oranlar ve takvim e-postanda.</p>
      </div>
      <div className="flex flex-[1_1_360px] gap-2.5">
        <label htmlFor="nl-email" className="sr-only">E-posta adresin</label>
        <input id="nl-email" name="email" type="email" required placeholder="E-posta adresin" className="h-12 min-w-0 flex-1 rounded-[10px] border-0 bg-white px-4 text-base text-[#0B1220] outline-none focus:ring-4 focus:ring-white/40" />
        <button type="submit" disabled={state === "sending"} className="h-12 rounded-[10px] bg-navy px-5 text-[15px] font-extrabold text-navy-fg disabled:opacity-60">
          {state === "sending" ? "Gönderiliyor…" : "Abone ol"}
        </button>
      </div>
      {state === "ok" && <p className="basis-full text-sm font-semibold" role="status">Kaydın alındı. Onay e-postası gönderilecek.</p>}
      {state === "error" && <p className="basis-full text-sm font-semibold" role="alert">Kayıt alınamadı, lütfen tekrar dene.</p>}
    </form>
  );
}
