import { NextResponse, type NextRequest } from "next/server";
import { getChart, getGramChart } from "@/lib/market/service";
import { cryptoInstrument, getInstrument } from "@/lib/market/instruments";
import { CHART_RANGES, type ChartRange } from "@/lib/market/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const id = (req.nextUrl.searchParams.get("id") ?? "").toUpperCase();
  const type = req.nextUrl.searchParams.get("type");
  const rangeParam = req.nextUrl.searchParams.get("range") ?? "1d";
  const range = (CHART_RANGES.some((r) => r.value === rangeParam) ? rangeParam : "1d") as ChartRange;

  if (!/^[A-Z0-9]{1,15}$/.test(id)) return NextResponse.json({ error: "Geçersiz sembol" }, { status: 400 });

  let data;
  if (id === "GRAM") {
    data = await getGramChart(range);
  } else {
    const inst = getInstrument(id) ?? (type === "crypto" ? cryptoInstrument(id) : undefined);
    if (!inst) return NextResponse.json({ error: "Sembol bulunamadı" }, { status: 404 });
    data = await getChart(inst, range);
  }
  const maxAge = range === "1d" ? 60 : range === "5d" ? 300 : 1800;
  return NextResponse.json(data, {
    headers: { "Cache-Control": `public, s-maxage=${maxAge}, stale-while-revalidate=${maxAge * 2}` },
  });
}
