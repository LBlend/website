import { type Activity, type LanguageConfig, shownLanguages } from "@lib/languages";
import type { AnkiDay, AnkiDeckStats } from "@lib/sources/anki";
import { getStats } from "@lib/stats";

export interface StudySummary {
  /** Reviews per day, counting only days with reviews */
  dailyAverage: number;
  /** Share of days with reviews since the first review, 0-1 */
  daysStudied: number;
  longestStreak: number;
  currentStreak: number;
}

export interface LanguageStats {
  language: LanguageConfig;
  /** Total hours, and the hours per activity that add up to it (largest first) */
  hours: { total: number; byActivity: { activity: Activity; hours: number }[] };
  anki?: {
    cards: AnkiDeckStats["cards"];
    days: AnkiDay[];
    /** Anki's current day (it starts at the rollover hour, not midnight) */
    today: string;
    summary: StudySummary;
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;
const toTime = (date: string) => Date.parse(`${date}T00:00:00Z`);
const toDate = (time: number) => new Date(time).toISOString().slice(0, 10);

/** Today's date as Anki counts days: in the collection's timezone, rolling over at `rolloverHour` */
export function ankiToday(timezone: string, rolloverHour: number, now = Date.now()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(now - rolloverHour * 60 * 60 * 1000);
}

/** Streaks and averages from days with activity (sorted, unique YYYY-MM-DD dates) */
export function summarize(days: { date: string; count: number }[], today: string): StudySummary {
  if (days.length === 0) return { dailyAverage: 0, daysStudied: 0, longestStreak: 0, currentStreak: 0 };

  let longestStreak = 0;
  let run = 0;
  days.forEach((day, i) => {
    run = i > 0 && toTime(day.date) - toTime(days[i - 1].date) === DAY_MS ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run);
  });

  // The current streak survives until the end of today, even if today has no activity yet
  const studied = new Set(days.map((day) => day.date));
  let cursor = toTime(today);
  if (!studied.has(today)) cursor -= DAY_MS;
  let currentStreak = 0;
  while (studied.has(toDate(cursor))) {
    currentStreak++;
    cursor -= DAY_MS;
  }

  const total = days.reduce((sum, day) => sum + day.count, 0);
  const span = Math.round((toTime(today) - toTime(days[0].date)) / DAY_MS) + 1;
  return {
    dailyAverage: total / days.length,
    daysStudied: Math.min(1, days.length / span),
    longestStreak,
    currentStreak,
  };
}

export async function getLanguageStats(): Promise<LanguageStats[]> {
  const { anki } = await getStats();
  const today = ankiToday(anki.timezone, anki.rolloverHour);

  return shownLanguages.map((language) => {
    const deck = anki.languages[language.id];
    const byActivity: LanguageStats["hours"]["byActivity"] = [];
    if (deck) byActivity.push({ activity: "anki", hours: deck.hours });
    // Future activities (reading, immersion, ...) push their hours here
    byActivity.sort((a, b) => b.hours - a.hours);

    return {
      language,
      hours: { total: byActivity.reduce((sum, entry) => sum + entry.hours, 0), byActivity },
      anki: deck && {
        cards: deck.cards,
        days: deck.daily,
        today,
        summary: summarize(
          deck.daily.map(([date, reviews]) => ({ date, count: reviews })),
          today,
        ),
      },
    };
  });
}
