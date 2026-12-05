import { ANKI_STATS_URL } from "astro:env/server";
import { shownLanguages } from "@lib/languages";
import { defineSource, fetchJson, HOUR } from "./source";

export const cardStates = ["new", "learning", "young", "mature", "suspended"] as const;
export type CardState = (typeof cardStates)[number];

/** One row per day with reviews: [date (YYYY-MM-DD, Anki's day), reviews, minutes] */
export type AnkiDay = [string, number, number];

interface AnkiGroup {
  reviews: number;
  hours: number;
  cards: Record<CardState | "total", number>;
  daily: AnkiDay[];
}

// Served by anki-mirror (a separate service that syncs from AnkiWeb every 12 hours)
interface AnkiPayload {
  syncedAt: string;
  timezone: string;
  rolloverHour: number;
  collection: AnkiGroup;
  decks: Record<string, AnkiGroup>;
}

export type AnkiDeckStats = Pick<AnkiGroup, "reviews" | "hours" | "cards" | "daily">;

const isGroup = (group: AnkiGroup | undefined): group is AnkiGroup =>
  typeof group?.hours === "number" && typeof group.cards?.total === "number" && Array.isArray(group.daily);

export default defineSource({
  name: "anki",
  intervalMs: HOUR,
  isConfigured: () => Boolean(ANKI_STATS_URL),
  fetch: (signal) => fetchJson<AnkiPayload>(ANKI_STATS_URL!, {}, signal),
  derive: (payload) => {
    if (!isGroup(payload.collection) || typeof payload.decks !== "object") {
      throw new Error("Unexpected anki-mirror response");
    }
    // Only languages marked showStats make it past here, so hidden decks never reach a page or /api/stats/anki
    const languages: Record<string, AnkiDeckStats> = {};
    for (const language of shownLanguages) {
      const deck = language.anki && payload.decks[language.anki.deck];
      if (!isGroup(deck)) continue;
      const { reviews, hours, cards, daily } = deck;
      languages[language.id] = { reviews, hours, cards, daily };
    }
    return {
      syncedAt: payload.syncedAt as string | null,
      timezone: payload.timezone,
      rolloverHour: payload.rolloverHour,
      hours: payload.collection.hours,
      languages,
    };
  },
  fallback: {
    syncedAt: null as string | null,
    timezone: "Europe/Oslo",
    rolloverHour: 4,
    hours: 0,
    languages: {} as Record<string, AnkiDeckStats>,
  },
});
