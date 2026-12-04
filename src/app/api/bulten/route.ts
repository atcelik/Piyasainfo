import { NextResponse } from "next/server";

// Bülten aboneliği. NEWSLETTER_WEBHOOK_URL tanımlıysa kayıt oraya iletilir (ör. e-posta servisi, Make, Zapier).
// Tanımlı değilse sunucu kaydına yazılır. Çift onay (double opt-in) e-posta servisinde açılmalıdır.

const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  hits.set(ip, list);
  if (list.length > 5) return NextResponse.json({ error: "Çok fazla deneme." }, { status: 429 });

  let email = "";
  try {
    email = String(((await req.json()) as { email?: unknown }).email ?? "").trim().toLowerCase().slice(0, 200);
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Geçerli bir e-posta adresi girin." }, { status: 400 });

  const hook = process.env.NEWSLETTER_WEBHOOK_URL;
  if (hook) {
    try {
      await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, at: new Date().toISOString() }) });
    } catch {
      return NextResponse.json({ error: "Şu anda kaydedilemedi." }, { status: 502 });
    }
  } else {
    console.info("[bulten]", email);
  }
  return NextResponse.json({ ok: true });
}
