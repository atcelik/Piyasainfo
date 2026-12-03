"use client";

import { useState } from "react";

type State = "idle" | "sending" | "ok" | "error";

export function ContactForm() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    setError("");
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch("/api/iletisim", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Mesaj gönderilemedi.");
      setState("ok");
      form.reset();
    } catch (err) {
      setError((err as Error).message);
      setState("error");
    }
  }

  if (state === "ok") {
    return (
      <div className="rounded-xl bg-up-soft p-5 text-sm" role="status">
        <p className="font-semibold text-up">Mesajınız alındı.</p>
        <p className="mt-1 text-muted">En kısa sürede size dönüş yapacağız.</p>
      </div>
    );
  }

  const input = "w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-accent";
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate={false}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="mb-1.5 block text-xs font-medium text-muted">Ad Soyad</label>
          <input id="c-name" name="name" required maxLength={100} className={input} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="c-email" className="mb-1.5 block text-xs font-medium text-muted">E-posta</label>
          <input id="c-email" name="email" type="email" required maxLength={200} className={input} autoComplete="email" />
        </div>
      </div>
      <div>
        <label htmlFor="c-subject" className="mb-1.5 block text-xs font-medium text-muted">Konu</label>
        <select id="c-subject" name="subject" className={input} defaultValue="Genel">
          <option>Genel</option>
          <option>Düzeltme talebi</option>
          <option>Reklam ve iş birliği</option>
          <option>Teknik sorun</option>
        </select>
      </div>
      <div>
        <label htmlFor="c-message" className="mb-1.5 block text-xs font-medium text-muted">Mesaj</label>
        <textarea id="c-message" name="message" required minLength={10} maxLength={5000} rows={6} className={input} />
      </div>
      {/* Bot tuzağı: gerçek kullanıcılar bu alanı görmez */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="flex items-start gap-2 text-xs text-muted">
        <input type="checkbox" name="kvkk" required className="mt-0.5" />
        <span>Kişisel verilerimin talebimin yanıtlanması amacıyla işlenmesini kabul ediyorum.</span>
      </label>
      {state === "error" && <p className="text-sm text-down" role="alert">{error}</p>}
      <button type="submit" disabled={state === "sending"} className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg hover:opacity-90 disabled:opacity-60">
        {state === "sending" ? "Gönderiliyor…" : "Gönder"}
      </button>
    </form>
  );
}
