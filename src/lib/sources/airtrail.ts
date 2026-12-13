import { AIRTRAIL_API_KEY, AIRTRAIL_URL } from "astro:env/server";
import { geoDistance } from "d3-geo";
import { defineSource, fetchJson, HOUR } from "./source";

// The parts of AirTrail's /api/v1/flights response that are used. A flight also carries seats, passengers, notes,
// flight numbers etc., which are dropped in fetch() so they never reach the database or /api/stats/airtrail
interface AirTrailAirport {
  icao: string;
  latitude: number;
  longitude: number;
}

interface AirTrailFlight {
  date: string; // YYYY-MM-DD
  arrival: string | null; // ISO date-time
  duration: number | null; // Seconds
  distanceKm?: number | null; // Not sent by older AirTrail versions, e.g. 3.14
  from: AirTrailAirport | null;
  to: AirTrailAirport | null;
}

interface AirTrailPage {
  data: AirTrailFlight[];
  page: { nextCursor: string | null };
}

interface AirTrailPayload {
  flights: AirTrailFlight[];
}

const MAX_PAGES = 50; // 100 flights a page
const EARTH_RADIUS_KM = 6371.0088; // What AirTrail (through MapLibre) uses

// AirTrail's own default when there is no manual or track distance, for instances too old to send distanceKm
const greatCircleKm = (from: AirTrailAirport | null, to: AirTrailAirport | null) =>
  from && to ? geoDistance([from.longitude, from.latitude], [to.longitude, to.latitude]) * EARTH_RADIUS_KM : 0;

const slimAirport = (airport: AirTrailAirport | null): AirTrailAirport | null =>
  airport && {
    icao: airport.icao,
    latitude: airport.latitude,
    longitude: airport.longitude,
  };

async function fetchFlights(signal: AbortSignal): Promise<AirTrailPayload> {
  const flights: AirTrailFlight[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    // scope=mine is the default, but is explicit so an admin key never picks up other users' flights
    const params = new URLSearchParams({ scope: "mine", limit: "100", ...(cursor && { cursor }) });
    const res: AirTrailPage = await fetchJson<AirTrailPage>(
      new URL(`api/v1/flights?${params}`, AIRTRAIL_URL).href,
      { headers: { Authorization: `Bearer ${AIRTRAIL_API_KEY}` } },
      signal,
    );
    if (!Array.isArray(res.data)) throw new Error("Unexpected AirTrail response");
    flights.push(
      ...res.data.map((flight) => ({
        date: flight.date,
        arrival: flight.arrival,
        duration: flight.duration,
        distanceKm: flight.distanceKm ?? null,
        from: slimAirport(flight.from),
        to: slimAirport(flight.to),
      })),
    );
    cursor = res.page?.nextCursor ?? null;
    if (!cursor) return { flights };
  }
  throw new Error(`AirTrail returned more than ${MAX_PAGES} pages of flights`);
}

// Planned flights are left out, like AirTrail's own stats do
const isCompleted = (flight: AirTrailFlight, now: Date) => {
  if (flight.arrival) return new Date(flight.arrival) <= now;
  const today = now.toLocaleDateString("sv", { timeZone: "Europe/Oslo" }); // YYYY-MM-DD
  return flight.date <= today;
};

export default defineSource({
  name: "airtrail",
  intervalMs: HOUR,
  isConfigured: () => Boolean(AIRTRAIL_URL && AIRTRAIL_API_KEY),
  fetch: fetchFlights,
  derive: (payload) => {
    if (!Array.isArray(payload.flights)) throw new Error("Unexpected AirTrail payload");
    const now = new Date();
    const flights = payload.flights.filter((flight) => isCompleted(flight, now));

    let distanceKm = 0;
    let seconds = 0;
    const airports = new Set<string>();

    for (const flight of flights) {
      distanceKm += flight.distanceKm ?? greatCircleKm(flight.from, flight.to);
      seconds += flight.duration ?? 0;
      if (flight.from) airports.add(flight.from.icao);
      if (flight.to) airports.add(flight.to.icao);
    }

    return {
      flights: flights.length,
      distanceKm,
      hours: seconds / 3600,
      airports: airports.size,
    };
  },
  fallback: { flights: 0, distanceKm: 0, hours: 0, airports: 0 },
});
