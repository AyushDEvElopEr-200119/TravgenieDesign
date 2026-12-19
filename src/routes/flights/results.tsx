import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Briefcase,
  Check,
  ChevronDown,
  Luggage,
  Plane,
  PlaneTakeoff,
} from "lucide-react";
import { AirlineLogo } from "@/components/brand/AirlineLogo";
import { AppShell } from "@/components/layout/AppShell";
import { Button, Card, Checkbox, RangeSlider, UnderlineTabs } from "@/components/ui/primitives";
import { flights, type Flight } from "@/data/travel";
import {
  airportArea,
  cabinFactor,
  cabinLabel,
  findAirport,
  formatDay,
  journeys,
  travellersLabel,
  validateFlightSearch,
  type Leg,
} from "@/lib/flightSearch";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/flights/results")({
  validateSearch: validateFlightSearch,
  head: () => ({
    meta: [
      { title: "Flight Results | TravGenie" },
      {
        name: "description",
        content: "Compare corporate flights with fares, baggage and fare rules side by side.",
      },
      { property: "og:title", content: "Flight Results | TravGenie" },
      {
        property: "og:description",
        content: "Negotiated corporate fares, checked against your travel policy.",
      },
    ],
  }),
  component: FlightResultsPage,
});

/** Airlines with negotiated corporate fares (from the flight policy). */
const CORPORATE_AIRLINES = ["Oman Air", "Emirates", "Qatar Airways"];

const hour = (hhmm: string) => Number(hhmm.split(":")[0]);
const minutes = (dur: string) => {
  const m = /(\d+)h\s*(\d+)?m?/.exec(dur);
  return m ? Number(m[1]) * 60 + Number(m[2] ?? 0) : 0;
};
const pad = (n: number) => `${String(n).padStart(2, "0")}:00`;
const cityName = (code: string) => findAirport(code)?.city ?? code;

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-dashed border-border pt-5 first:border-t-0 first:pt-0">
      <h3 className="eyebrow mb-3.5 text-[10.5px] text-muted-foreground">{title}</h3>
      {children}
    </div>
  );
}

function FlightCard({
  flight,
  price,
  cabin,
  actionLabel,
  selected,
  onSelect,
}: {
  flight: Flight;
  price: number;
  cabin: string;
  actionLabel: string;
  selected: boolean;
  onSelect: () => void;
}) {
  const [open, setOpen] = useState(false);
  const corporate = CORPORATE_AIRLINES.includes(flight.airline);
  return (
    <Card className={cn("group overflow-hidden lift", selected && "border-brand ring-2 ring-brand/20")}>
      <div className="flex flex-col 2xl:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-5 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5 sm:w-[170px] sm:shrink-0">
            <AirlineLogo name={flight.airline} size={52} />
            <div>
              <p className="text-[15px] font-bold">{flight.airline}</p>
              <p className="text-[12.5px] font-medium text-muted-foreground">
                {flight.code} {flight.id.slice(2)}
              </p>
              {corporate ? (
                <span className="mt-1 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-[10.5px] font-bold text-brand">
                  Corporate fare
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-1 items-center gap-4">
            <div>
              <p className="text-[30px] leading-none font-extrabold tracking-[-0.03em]">{flight.depart}</p>
              <p className="mt-1 text-[12px] font-bold tracking-[0.12em] text-muted-foreground">{flight.departCode}</p>
            </div>
            <div className="flex min-w-[110px] flex-1 flex-col items-center gap-1.5">
              <span className="text-[12px] font-semibold text-secondary-foreground">{flight.duration}</span>
              <span className="flex w-full items-center">
                <span className="size-2 rounded-full border-2 border-brand" />
                <span className="h-0 flex-1 border-t-2 border-dashed border-ink/20" />
                <Plane className="size-4 rotate-45 text-ink" />
                <span className="h-0 flex-1 border-t-2 border-dashed border-ink/20" />
                <span className="size-2 rounded-full bg-brand" />
              </span>
              <span className="rounded-full bg-success-bg px-2 py-0.5 text-[11px] font-bold text-success-text">
                {flight.stops}
              </span>
            </div>
            <div className="text-right">
              <p className="text-[30px] leading-none font-extrabold tracking-[-0.03em]">{flight.arrive}</p>
              <p className="mt-1 text-[12px] font-bold tracking-[0.12em] text-muted-foreground">{flight.arriveCode}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-dashed border-border px-5 py-4 2xl:w-[200px] 2xl:flex-col 2xl:items-start 2xl:justify-center 2xl:border-t-0 2xl:border-l">
          <span className="flex items-center gap-2 text-[13px] font-medium text-secondary-foreground">
            <Briefcase className="size-4" /> {flight.checkedBag}
          </span>
          <span className="flex items-center gap-2 text-[13px] font-medium text-secondary-foreground">
            <Luggage className="size-4" /> {flight.cabinBag}
          </span>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="flex items-center gap-1 text-[12.5px] font-semibold text-secondary-foreground hover:text-ink"
          >
            Details & fare rules
            <ChevronDown className={cn("size-3.5 transition-transform duration-200", open && "rotate-180")} />
          </button>
        </div>

        <div className="flex items-center justify-between gap-5 bg-surface px-5 py-4 2xl:w-[200px] 2xl:flex-col 2xl:items-stretch 2xl:justify-center 2xl:border-l 2xl:border-border">
          <div className="2xl:text-left">
            <p className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground">USD</p>
            <p className="text-[32px] leading-none font-extrabold tracking-[-0.03em]">{price}</p>
            <p className="mt-1 text-[12px] text-muted-foreground">per traveller</p>
          </div>
          <Button
            variant={selected ? "outline" : "primary"}
            className="w-[140px] 2xl:w-full"
            onClick={onSelect}
            icon={selected ? <Check className="size-4" /> : undefined}
          >
            {selected ? "Selected" : actionLabel}
          </Button>
        </div>
      </div>

      <div
        className={cn(
          "grid overflow-hidden transition-all duration-200 ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0">
          <div className="m-3 mt-0 rounded-2xl bg-brand p-4 text-[13px] text-white/70">
            <p className="font-bold text-white">
              {flight.airline} {flight.id} · {cabin}
            </p>
            <p className="mt-1">
              {flight.departCode} {flight.depart} → {flight.arriveCode} {flight.arrive} · {flight.duration} ·{" "}
              {flight.stops}
            </p>
            <p className="mt-1">
              Baggage: {flight.checkedBag} check-in + {flight.cabinBag} cabin · Complimentary meal
            </p>
            <p className="mt-1">Cancellation and date changes: charges apply.</p>
          </div>
        </div>
      </div>
    </Card>
  );
}

type SortKey = "recommended" | "lowest" | "shortest";

function FlightResultsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const trips = journeys(search);
  const journey: Leg = trips[search.leg]!;
  const isLast = search.leg === trips.length - 1;
  const factor = cabinFactor[search.cabin];
  const priceOf = (f: Flight) => Math.round(f.price * factor);

  const [directOnly, setDirectOnly] = useState(search.direct);
  const [corporateOnly, setCorporateOnly] = useState(search.corporate);
  const [airlines, setAirlines] = useState<string[]>([]);
  const [depTime, setDepTime] = useState<[number, number]>([0, 24]);
  const [arrTime, setArrTime] = useState<[number, number]>([0, 24]);
  const [sort, setSort] = useState<SortKey>("recommended");
  const [picked, setPicked] = useState<Record<number, string>>({});

  const routeFlights = useMemo(() => {
    const from = airportArea(journey.from, search.nearby);
    const to = airportArea(journey.to, search.nearby);
    return flights.filter((f) => from.includes(f.departCode) && to.includes(f.arriveCode));
  }, [journey.from, journey.to, search.nearby]);

  const airlineOptions = useMemo(() => {
    const best = new Map<string, number>();
    routeFlights.forEach((f) => best.set(f.airline, Math.min(best.get(f.airline) ?? Infinity, priceOf(f))));
    return [...best.entries()].map(([name, price]) => ({ name, price }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeFlights, factor]);

  const filtered = useMemo(
    () =>
      routeFlights.filter((f) => {
        if (directOnly && f.stops !== "Direct") return false;
        if (corporateOnly && !CORPORATE_AIRLINES.includes(f.airline)) return false;
        if (airlines.length && !airlines.includes(f.airline)) return false;
        const d = hour(f.depart);
        const a = hour(f.arrive);
        return d >= depTime[0] && d < Math.max(depTime[1], depTime[0] + 1) && a >= arrTime[0] && a < Math.max(arrTime[1], arrTime[0] + 1);
      }),
    [routeFlights, directOnly, corporateOnly, airlines, depTime, arrTime],
  );

  const shown = useMemo(() => {
    const by: Record<SortKey, (a: Flight, b: Flight) => number> = {
      recommended: (a, b) =>
        Number(CORPORATE_AIRLINES.includes(b.airline)) - Number(CORPORATE_AIRLINES.includes(a.airline)) ||
        a.price - b.price,
      lowest: (a, b) => a.price - b.price,
      shortest: (a, b) => minutes(a.duration) - minutes(b.duration) || a.price - b.price,
    };
    return [...filtered].sort(by[sort]);
  }, [filtered, sort]);

  const cheapest = filtered.length ? Math.min(...filtered.map(priceOf)) : 0;
  const fastest = filtered.length ? filtered.reduce((a, b) => (minutes(b.duration) < minutes(a.duration) ? b : a)) : null;

  const toggle = (list: string[], set: (v: string[]) => void, name: string) =>
    set(list.includes(name) ? list.filter((n) => n !== name) : [...list, name]);

  const clearAll = () => {
    setDirectOnly(false);
    setCorporateOnly(false);
    setAirlines([]);
    setDepTime([0, 24]);
    setArrTime([0, 24]);
  };

  const goToLeg = (i: number) => {
    clearAll();
    setDirectOnly(search.direct);
    setCorporateOnly(search.corporate);
    navigate({ to: "/flights/results", search: { ...search, leg: i } });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const select = (f: Flight) => {
    setPicked((p) => ({ ...p, [search.leg]: f.id }));
    if (isLast) navigate({ to: "/flights/book" });
    else goToLeg(search.leg + 1);
  };

  const journeyLabel = (i: number) =>
    search.trip === "round" ? (i === 0 ? "Outbound" : "Return") : `Flight ${i + 1}`;
  const actionLabel = isLast ? "Select" : `Select ${search.trip === "round" ? "outbound" : ""}`.trim();
  const fromAirport = findAirport(journey.from);
  const toAirport = findAirport(journey.to);

  return (
    <AppShell active="flights" service="flight" user={{ initials: "RR", name: "Richard" }}>
      <section className="relative overflow-hidden rounded-[18px] bg-brand p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:linear-gradient(to_left,black,transparent_70%)]" />
        <div className="relative flex flex-wrap items-center gap-x-8 gap-y-5">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-display text-[30px] leading-none sm:text-[36px]">
              {fromAirport?.city} ({journey.from})
            </span>
            <span className="flex size-10 items-center justify-center rounded-full bg-lime-400 text-ink">
              {search.trip === "round" ? <ArrowLeftRight className="size-4" /> : <ArrowRight className="size-4" />}
            </span>
            <span className="font-display text-[30px] leading-none sm:text-[36px]">
              {toAirport?.city} ({journey.to})
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[13px] font-semibold">
            {[
              search.trip === "round"
                ? `${formatDay(search.legs[0]!.date)} – ${formatDay(search.returnDate)}`
                : formatDay(journey.date),
              travellersLabel(search),
              cabinLabel(search.cabin),
            ].map((t) => (
              <span key={t} className="rounded-full border border-white/15 px-3 py-1.5 text-white/80">
                {t}
              </span>
            ))}
          </div>
          <Link to="/flights" search={search} className="ml-auto">
            <Button variant="lime">Modify Search</Button>
          </Link>
        </div>

        {trips.length > 1 ? (
          <div className="relative mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Flights in this trip">
            {trips.map((t, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === search.leg}
                onClick={() => goToLeg(i)}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-4 py-2 text-left text-[13px] transition-colors",
                  i === search.leg
                    ? "border-lime-400 bg-lime-400 text-ink"
                    : "border-white/15 text-white/80 hover:border-white/40",
                )}
              >
                {picked[i] ? <Check className="size-3.5" /> : <PlaneTakeoff className="size-3.5" />}
                <span className="font-semibold">{journeyLabel(i)}</span>
                <span className="opacity-70">
                  {t.from} → {t.to} · {formatDay(t.date, "d MMM")}
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </section>

      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        <Card className="h-fit shrink-0 space-y-5 p-5 lg:sticky lg:top-24 lg:w-[270px]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[21px] leading-none">Filter Results</h2>
            <button onClick={clearAll} className="text-[13px] font-semibold text-secondary-foreground hover:text-ink">
              Clear All
            </button>
          </div>

          <FilterSection title="Stops & Fares">
            <div className="space-y-3">
              <Checkbox checked={directOnly} onChange={setDirectOnly} label="Direct flights only" />
              <Checkbox checked={corporateOnly} onChange={setCorporateOnly} label="Corporate fares only" />
            </div>
          </FilterSection>

          <FilterSection title={`Departure Time (${journey.from})`}>
            <RangeSlider label="Departure time" value={depTime} onChange={setDepTime} />
            <p className="mt-2 text-[13px] font-semibold">
              {pad(depTime[0])} – {pad(depTime[1])}
            </p>
          </FilterSection>

          <FilterSection title={`Arrival Time (${journey.to})`}>
            <RangeSlider label="Arrival time" value={arrTime} onChange={setArrTime} />
            <p className="mt-2 text-[13px] font-semibold">
              {pad(arrTime[0])} – {pad(arrTime[1])}
            </p>
          </FilterSection>

          <FilterSection title="Airlines">
            {airlineOptions.length ? (
              <ul className="space-y-3">
                {airlineOptions.map((a) => (
                  <li key={a.name} className="flex items-center justify-between gap-2">
                    <Checkbox
                      checked={airlines.includes(a.name)}
                      onChange={() => toggle(airlines, setAirlines, a.name)}
                      label={a.name}
                    />
                    <span className="text-[12.5px] font-medium text-muted-foreground">USD {a.price}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-muted-foreground">No airlines on this route.</p>
            )}
          </FilterSection>
        </Card>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-full border border-border bg-card py-1 pr-4 pl-2">
            <UnderlineTabs
              value={sort}
              onChange={setSort}
              options={[
                { value: "recommended", label: "Recommended" },
                { value: "lowest", label: cheapest ? `Lowest Price · USD ${cheapest}` : "Lowest Price" },
                { value: "shortest", label: fastest ? `Shortest · ${fastest.duration}` : "Shortest Duration" },
              ]}
            />
            <span className="text-[13px] font-medium text-muted-foreground">
              {shown.length} flight{shown.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {shown.length ? (
              shown.map((f) => (
                <FlightCard
                  key={f.id}
                  flight={f}
                  price={priceOf(f)}
                  cabin={cabinLabel(search.cabin)}
                  actionLabel={actionLabel}
                  selected={picked[search.leg] === f.id}
                  onSelect={() => select(f)}
                />
              ))
            ) : routeFlights.length ? (
              <Card className="p-12 text-center">
                <p className="font-display text-[24px]">No flights match your filters</p>
                <Button variant="link" className="mt-3" onClick={clearAll}>
                  Clear all filters
                </Button>
              </Card>
            ) : (
              <Card className="p-12 text-center">
                <p className="font-display text-[24px]">
                  No corporate fares from {cityName(journey.from)} to {cityName(journey.to)} yet
                </p>
                <p className="mx-auto mt-2 max-w-[420px] text-[14px] text-secondary-foreground">
                  Your travel desk hasn't loaded fares for this route. Try another route or nearby airports, or
                  contact the travel desk.
                </p>
                <Link to="/flights" search={search}>
                  <Button variant="outline" className="mt-5">
                    Change route
                  </Button>
                </Link>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
