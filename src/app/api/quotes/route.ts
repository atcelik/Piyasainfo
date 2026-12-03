import { NextResponse, type NextRequest } from "next/server";
import { getQuotes } from "@/lib/market/service";
import { getInstrument } from "@/lib/market/instruments";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("ids") ?? "";
  const ids = Array.from(
    new Set(
      raw
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter((s) => s === "GRAM" || !!getInstrument(s)),
    ),
  ).slice(0, 60);
  if (!ids.length) return NextResponse.json({ error: "Geçerli bir sembol belirtin (ids=USDTRY,XU100)" }, { status: 400 });
  const quotes = await getQuotes(ids);
  return NextResponse.json(
    { quotes, fetchedAt: Date.now() },
    { headers: { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=40" } },
  );
}
