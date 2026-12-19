import { addDays, differenceInCalendarDays, format, isValid, parseISO } from "date-fns";

/** Destinations offered in the hotel search. `hasHotels` marks cities with inventory in the demo data. */
export const hotelCities = [
  { name: "Dubai, United Arab Emirates", short: "Dubai", country: "UAE" },
  { name: "Abu Dhabi, United Arab Emirates", short: "Abu Dhabi", country: "UAE" },
  { name: "Muscat, Oman", short: "Muscat", country: "Oman" },
  { name: "Doha, Qatar", short: "Doha", country: "Qatar" },
  { name: "Riyadh, Saudi Arabia", short: "Riyadh", country: "Saudi Arabia" },
  { name: "Bangalore, India", short: "Bangalore", country: "India" },
  { name: "Mumbai, India", short: "Mumbai", country: "India" },
  { name: "London, United Kingdom", short: "London", country: "UK" },
  { name: "Singapore", short: "Singapore", country: "Singapore" },
];

export const NEAR_ME = "Current location";

export type SearchMode = "city" | "near" | "multi";

export type Stop = { city: string; checkIn: string; checkOut: string };

export type HotelSearch = {
  mode: SearchMode;
  stops: Stop[];
  /** Index of the stop shown on the results page (multi-city). */
  stop: number;
  rooms: number;
  adults: number;
  children: number;
  business: boolean;
  preferred: boolean;
  inPolicy: boolean;
  stars: number[];
  maxPrice: number;
};

export const MAX_STOPS = 4;
export const POLICY_CAP = 280;
export const PRICE_LIMIT = 500;

export const toISO = (d: Date) => format(d, "yyyy-MM-dd");

export function parseDay(iso: string): Date | undefined {
  const d = parseISO(iso);
  return isValid(d) ? d : undefined;
}

export function formatDay(iso: string, pattern = "EEE, d MMM yyyy") {
  const d = parseDay(iso);
  return d ? format(d, pattern) : "Select date";
}

export function nightsBetween(checkIn: string, checkOut: string) {
  const a = parseDay(checkIn);
  const b = parseDay(checkOut);
  return a && b ? differenceInCalendarDays(b, a) : 0;
}

export function guestsLabel(s: Pick<HotelSearch, "rooms" | "adults" | "children">) {
  const guests = s.adults + s.children;
  return `${s.rooms} Room${s.rooms > 1 ? "s" : ""}, ${guests} Guest${guests > 1 ? "s" : ""}`;
}

export function defaultStop(city = hotelCities[0]!.name, from = addDays(new Date(), 7)): Stop {
  return { city, checkIn: toISO(from), checkOut: toISO(addDays(from, 3)) };
}

export function defaultSearch(): HotelSearch {
  return {
    mode: "city",
    stops: [defaultStop()],
    stop: 0,
    rooms: 1,
    adults: 1,
    children: 0,
    business: false,
    preferred: true,
    inPolicy: true,
    stars: [],
    maxPrice: PRICE_LIMIT,
  };
}

const clampInt = (v: unknown, min: number, max: number, fallback: number) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : v === "true" ? true : v === "false" ? false : fallback);

/** Router `validateSearch` for /hotels/results: tolerant of missing or bad params. */
export function validateHotelSearch(raw: Record<string, unknown>): HotelSearch {
  const d = defaultSearch();
  const stops = Array.isArray(raw["stops"])
    ? (raw["stops"] as unknown[])
        .filter((s): s is Stop => {
          const o = s as Partial<Stop> | null;
          return !!o && typeof o.city === "string" && !!parseDay(String(o.checkIn)) && !!parseDay(String(o.checkOut));
        })
        .slice(0, MAX_STOPS)
    : [];
  const mode = raw["mode"] === "near" || raw["mode"] === "multi" ? raw["mode"] : "city";
  const finalStops = stops.length ? stops : d.stops;
  return {
    mode,
    stops: finalStops,
    stop: clampInt(raw["stop"], 0, finalStops.length - 1, 0),
    rooms: clampInt(raw["rooms"], 1, 5, d.rooms),
    adults: clampInt(raw["adults"], 1, 10, d.adults),
    children: clampInt(raw["children"], 0, 6, d.children),
    business: bool(raw["business"], d.business),
    preferred: bool(raw["preferred"], d.preferred),
    inPolicy: bool(raw["inPolicy"], d.inPolicy),
    stars: Array.isArray(raw["stars"])
      ? (raw["stars"] as unknown[]).map(Number).filter((n) => n >= 1 && n <= 5)
      : d.stars,
    maxPrice: clampInt(raw["maxPrice"], 50, PRICE_LIMIT, d.maxPrice),
  };
}
