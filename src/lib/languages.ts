import KoreaFlag from "@assets/icons/korea.svg";

/**
 * Ways I spend time on a language. Each one adds its hours to the language's total.
 * Only Anki is tracked so far; reading, immersion etc. get their own entry (and data source) later.
 */
export const activities = ["anki"] as const;
export type Activity = (typeof activities)[number];

export interface LanguageConfig {
  id: string;
  /** The language's name in the language itself */
  name: string;
  flag?: typeof KoreaFlag;
  /** Show this language's stats on the about page. Hidden languages are not sent to the browser or the stats API. */
  showStats: boolean;
  /** Top-level Anki deck: every deck below it counts towards this language */
  anki?: { deck: string };
}

export const languages: LanguageConfig[] = [
  { id: "korean", name: "한국어", flag: KoreaFlag, showStats: true, anki: { deck: "한국어" } },
  { id: "japanese", name: "日本語", showStats: false, anki: { deck: "日本語" } },
  { id: "chinese", name: "汉语", showStats: false, anki: { deck: "汉语" } },
];

export const shownLanguages = languages.filter((language) => language.showStats);
