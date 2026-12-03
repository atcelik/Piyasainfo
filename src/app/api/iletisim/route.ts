import { NextResponse } from "next/server";

// İletişim formu uç noktası. Mesajlar şimdilik sunucu kaydına yazılır.
// E-posta göndermek için CONTACT_WEBHOOK_URL tanımlayın (ör. Slack, Make, Zapier veya kendi e-posta servisiniz).

const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return NextResponse.json({ error: "Çok fazla deneme. Lütfen biraz sonra tekrar deneyin." }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }
  if (body.website) return NextResponse.json({ ok: true }); // bot

  const name = String(body.name ?? "").trim().slice(0, 100);
  const email = String(body.email ?? "").trim().slice(0, 200);
  const subject = String(body.subject ?? "Genel").trim().slice(0, 100);
  const message = String(body.message ?? "").trim().slice(0, 5000);

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10 || !body.kvkk) {
    return NextResponse.json({ error: "Lütfen tüm alanları doğru doldurun." }, { status: 400 });
  }

  const payload = { name, email, subject, message, at: new Date().toISOString() };
  const hook = process.env.CONTACT_WEBHOOK_URL;
  if (hook) {
    try {
      await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: `Yeni iletişim mesajı: ${subject}\n${name} <${email}>\n\n${message}`, ...payload }) });
    } catch (err) {
      console.error("[iletisim] webhook hatası", err);
      return NextResponse.json({ error: "Mesaj şu anda iletilemedi." }, { status: 502 });
    }
  } else {
    console.info("[iletisim]", payload);
  }
  return NextResponse.json({ ok: true });
}
