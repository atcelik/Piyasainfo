// Veri toplayıcı: sunucudaki zamanlayıcı (deploy/systemd/piyasainfo-toplayici.timer) dakikada bir çağırır.
//   curl -fsS -X POST -H "Authorization: Bearer $COLLECTOR_TOKEN" http://127.0.0.1:3000/api/toplayici
// Yalnızca COLLECTOR_TOKEN ile ve yerel ağdan çağrılabilir.

import { collectSnapshot, isDemo } from "@/lib/market/service";

export const dynamic = "force-dynamic";

let running = false;

export async function POST(req: Request) {
  const token = process.env.COLLECTOR_TOKEN;
  if (!token || req.headers.get("authorization") !== `Bearer ${token}`) {
    return Response.json({ error: "yetkisiz" }, { status: 401 });
  }
  if (isDemo()) return Response.json({ skipped: "demo modu" });
  if (running) return Response.json({ skipped: "önceki toplama sürüyor" }, { status: 409 });
  running = true;
  try {
    const r = await collectSnapshot();
    return Response.json({ ok: true, ...r });
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 500 });
  } finally {
    running = false;
  }
}
