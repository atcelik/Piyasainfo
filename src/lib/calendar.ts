import fs from "node:fs";
import path from "node:path";

export type CalendarEvent = {
  date: string;
  time: string;
  country: string;
  title: string;
  importance: 1 | 2 | 3;
  previous?: string;
  forecast?: string;
  actual?: string;
};

export type CalendarData = { sample: boolean; events: CalendarEvent[] };

export const COUNTRIES: Record<string, { name: string; flag: string }> = {
  TR: { name: "Türkiye", flag: "🇹🇷" },
  US: { name: "ABD", flag: "🇺🇸" },
  EU: { name: "Euro Bölgesi", flag: "🇪🇺" },
  DE: { name: "Almanya", flag: "🇩🇪" },
  GB: { name: "Birleşik Krallık", flag: "🇬🇧" },
  JP: { name: "Japonya", flag: "🇯🇵" },
  CN: { name: "Çin", flag: "🇨🇳" },
};

export function getCalendar(): CalendarData {
  const file = path.join(process.cwd(), "content", "ekonomik-takvim.json");
  try {
    const json = JSON.parse(fs.readFileSync(file, "utf8")) as { sample?: boolean; events?: CalendarEvent[] };
    const events = (json.events ?? [])
      .filter((e) => e.date && e.title)
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
    return { sample: json.sample === true, events };
  } catch {
    return { sample: false, events: [] };
  }
}

/** İstanbul saatine göre bugünün tarihi (YYYY-MM-DD) */
export function todayIstanbul(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
