import { addDays } from "date-fns";
import { parseDay, toISO } from "@/lib/hotelSearch";

export { formatDay, parseDay, toISO } from "@/lib/hotelSearch";

export const airports = [
  { code: "MCT", city: "Muscat", name: "Muscat International Airport", country: "Oman" },
  { code: "SLL", city: "Salalah", name: "Salalah Airport", country: "Oman" },
  { code: "DXB", city: "Dubai", name: "Dubai International Airport", country: "UAE" },
  { code: "DWC", city: "Dubai", name: "Al Maktoum International", country: "UAE" },
  { code: "SHJ", city: "Sharjah", name: "Sharjah International Airport", country: "UAE" },
  { code: "AUH", city: "Abu Dhabi", name: "Zayed International Airport", country: "UAE" },
  { code: "DOH", city: "Doha", name: "Hamad International Airport", country: "Qatar" },
  { code: "RUH", city: "Riyadh", name: "King Khalid International", country: "Saudi Arabia" },
  { code: "BOM", city: "Mumbai", name: "Chhatrapati Shivaji Maharaj Intl", country: "India" },
  { code: "BLR", city: "Bangalore", name: "Kempegowda International", country: "India" },
  { code: "LHR", city: "London", name: "Heathrow Airport", country: "UK" },
  { code: "SIN", city: "Singapore", name: "Changi Airport", country: "Singapore" },
];

export type Airport = (typeof airports)[number];

export const findAirport = (code: string) => airports.find((a) => a.code === code);

/** Airports treated as one area when "Include nearby airports" is ticked. */
const nearbyGroups = [["DXB", "DWC", "SHJ"]];

export function airportArea(code: string, includeNearby: boolean) {
  if (!includeNearby) return [code];
  return nearbyGroups.find((g) => g.includes(code)) ?? [code];
}

export type TripType = "one-way" | "round" | "multi";
export type Cabin = "economy" | "premium" | "business" | "first";

export const cabins: { value: Cabin; label: string; note?: string }[] = [
  { value: "economy", label: "Economy" },
  { value: "premium", label: "Premium Economy", note: "Allowed on flights over 6 hours" },
  { value: "business", label: "Business", note: "Flights over 8 hours, with VP approval" },
  { value: "first", label: "First", note: "Not covered by company policy" },
];

/** Demo fares are Economy; other cabins are priced from them with these factors. */
export const cabinFactor: Record<Cabin, number> = { economy: 1, premium: 1.6, business: 3.2, first: 5 };

export type Leg = { from: string; to: string; date: string };

export type FlightSearch = {
  trip: TripType;
  legs: Leg[];
  /** Return date for round trips. */
  returnDate: string;
  /** Index of the journey shown on the results page. */
  leg: number;
  adults: number;
  children: number;
  infants: number;
  cabin: Cabin;
  direct: boolean;
  corporate: boolean;
  nearby: boolean;
};

export const MAX_LEGS = 5;

export function travellerCount(s: Pick<FlightSearch, "adults" | "children" | "infants">) {
  return s.adults + s.children + s.infants;
}

export function travellersLabel(s: Pick<FlightSearch, "adults" | "children" | "infants">) {
  const n = travellerCount(s);
  return `${n} Traveller${n > 1 ? "s" : ""}`;
}

export const cabinLabel = (c: Cabin) => cabins.find((x) => x.value === c)?.label ?? "Economy";

/** The flights to show, in order: one for one-way, out and back for round trips, every leg for multi-city. */
export function journeys(s: FlightSearch): Leg[] {
  const first = s.legs[0]!;
  if (s.trip === "round") return [first, { from: first.to, to: first.from, date: s.returnDate }];
  if (s.trip === "multi") return s.legs;
  return [first];
}

export function defaultFlightSearch(): FlightSearch {
  const depart = addDays(new Date(), 7);
  return {
    trip: "one-way",
    legs: [{ from: "MCT", to: "DXB", date: toISO(depart) }],
    returnDate: toISO(addDays(depart, 3)),
    leg: 0,
    adults: 1,
    children: 0,
    infants: 0,
    cabin: "economy",
    direct: false,
    corporate: true,
    nearby: false,
  };
}

const clampInt = (v: unknown, min: number, max: number, fallback: number) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};
const bool = (v: unknown, fallback: boolean) =>
  typeof v === "boolean" ? v : v === "true" ? true : v === "false" ? false : fallback;

/** Router `validateSearch` for /flights/results: tolerant of missing or bad params. */
export function validateFlightSearch(raw: Record<string, unknown>): FlightSearch {
  const d = defaultFlightSearch();
  const legs = Array.isArray(raw["legs"])
    ? (raw["legs"] as unknown[])
        .filter((l): l is Leg => {
          const o = l as Partial<Leg> | null;
          return !!o && !!findAirport(String(o.from)) && !!findAirport(String(o.to)) && !!parseDay(String(o.date));
        })
        .slice(0, MAX_LEGS)
    : [];
  const trip = raw["trip"] === "round" || raw["trip"] === "multi" ? raw["trip"] : "one-way";
  const finalLegs = legs.length ? legs : d.legs;
  const returnDate = parseDay(String(raw["returnDate"])) ? String(raw["returnDate"]) : d.returnDate;
  const s: FlightSearch = {
    trip,
    legs: finalLegs,
    returnDate,
    leg: 0,
    adults: clampInt(raw["adults"], 1, 9, d.adults),
    children: clampInt(raw["children"], 0, 8, d.children),
    infants: clampInt(raw["infants"], 0, 4, d.infants),
    cabin: cabins.some((c) => c.value === raw["cabin"]) ? (raw["cabin"] as Cabin) : d.cabin,
    direct: bool(raw["direct"], d.direct),
    corporate: bool(raw["corporate"], d.corporate),
    nearby: bool(raw["nearby"], d.nearby),
  };
  s.leg = clampInt(raw["leg"], 0, journeys(s).length - 1, 0);
  return s;
}
