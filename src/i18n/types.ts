export const locales = ["en", "no", "ko"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = {
  en: "English",
  no: "Norsk",
  ko: "한국어",
};

export interface Translations {
  hero: {
    coordinates: string;
  };
  nav: {
    home: string;
    blog: string;
    photos: string;
    about: string;
    microblog: string;
    projects: string;
    swimming: string;
  };
  blog: {
    title: string;
    description: string;
    selectTags: string;
    showingPosts: string;
    showingPost: string;
    noPosts: string;
    latestPosts: string;
    viewAllPosts: string;
    subscribe: string;
  };
  footer: {
    pgpKey: string;
    status: string;
    copiedXmr: string;
    enableJs: string;
  };
  intro: {
    greeting: string;
    ageText: string;
    welcome: string;
    passions: string;
    location: string;
    hopingChange: string;
  };
  visitedPlaces: {
    title: string;
    description: string;
    mapLabel: string;
    visitedList: string;
    sortBy: string;
    sortName: string;
    sortFirstVisit: string;
    zoomIn: string;
    zoomOut: string;
    resetZoom: string;
    zoomHint: string;
    flightStats: {
      title: string;
      flights: string;
      distance: string;
      hours: string;
      airports: string;
    };
  };
  stats: {
    title: string;
    quote: string;
    quoteAttribution: string;
    disclaimer: string;
    moviesWatched: string;
    showsWatched: string;
    watchingAnime: string;
    playingGames: string;
    clickingCircles: string;
    programming: string;
    flashcards: string;
    movingAround: string;
    flying: string;
    km: string;
    days: string;
    hours: string;
  };
  microblog: {
    title: string;
    noPosts: string;
    viewAll: string;
  };
  swimming: {
    title: string;
    pageTitle: string;
    description: string;
    onlyBestTimes: string;
    showPartials: string;
    distance: string;
    stroke: string;
    time: string;
    date: string;
    city: string;
    country: string;
    poolLength: string;
    partialDistance: string;
    yes: string;
    event: string;
    pool: string;
    split: string;
  };
  about: {
    title: string;
    pageTitle: string;
    semester: string;
    ects: string;
    name: string;
    birthday: string;
    location: string;
    sex: string;
    height: string;
    education: string;
    emailMe: string;
    callMe: string;
    highlightedProjects: string;
    viewAllProjects: string;
    programmingTools: string;
    humanLanguages: string;
    native: string;
    fluent: string;
    basicA2: string;
    basicA1: string;
    languagesDesc: string;
    courses: string;
    showAllCourses: string;
    showLess: string;
    timeline: string;
    present: string;
    durationDay: string;
    durationDays: string;
    categoryLife: string;
    categoryEducation: string;
    categoryWork: string;
    categoryVolunteer: string;
    categoryCertification: string;
    favourites: string;
    favouritesDesc: string;
    favouriteFood: string;
    favouriteMovie: string;
    favouriteTvShow: string;
    favouriteGame: string;
    favouriteAlbum: string;
  };
  languageStats: {
    description: string;
    hoursStudied: string;
    hours: string;
    activities: { anki: string };
    cards: string;
    totalCards: string;
    cardStates: { new: string; learning: string; young: string; mature: string; suspended: string };
    reviews: string;
    pastYear: string;
    dailyAverage: string;
    daysStudied: string;
    longestStreak: string;
    currentStreak: string;
    reviewCount: string;
    dayCount: string;
    tooltip: string;
    noReviews: string;
  };
  notFound: {
    title: string;
    message: string;
  };
  common: {
    minRead: string;
  };
  recentlyLikedMedia: {
    title: string;
    orderNote: string;
    scrollLeft: string;
    scrollRight: string;
    fetchError: string;
    movie: string;
    show: string;
    anime: string;
  };
  recentlyLikedSongs: {
    title: string;
    fetchError: string;
    currentFavourite: string;
    pastFavourite: string;
    unknownDate: string;
  };
  photos: {
    title: string;
    description: string;
    subtitle: string;
  };
}
