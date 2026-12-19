import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { startOfDay } from "date-fns";
import type { DateRange } from "react-day-picker";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  CircleAlert,
  LocateFixed,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
  User,
  X,
} from "lucide-react";
import hotelRoom from "@/assets/hotel-room.jpg";
import { SearchShell } from "@/components/layout/SearchShell";
import { TravelPolicyButton } from "@/components/policy/TravelPolicyButton";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button, Checkbox, PillTabs, Select } from "@/components/ui/primitives";
import {
  MAX_STOPS,
  NEAR_ME,
  POLICY_CAP,
  PRICE_LIMIT,
  defaultSearch,
  defaultStop,
  formatDay,
  guestsLabel,
  hotelCities,
  nightsBetween,
  parseDay,
  toISO,
  validateHotelSearch,
  type HotelSearch,
  type SearchMode,
  type Stop,
} from "@/lib/hotelSearch";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/hotels/")({
  // Optional params let "Modify Search" on the results page reopen this form pre-filled.
  validateSearch: (raw: Record<string, unknown>) => raw as Partial<HotelSearch>,
  head: () => ({
    meta: [
      { title: "Hotel Search | TravGenie Corporate Travel" },
      {
        name: "description",
        content:
          "Find company-preferred hotels with negotiated corporate rates, free cancellation and in-policy stays worldwide.",
      },
      { property: "og:title", content: "Hotel Search | TravGenie" },
      {
        property: "og:description",
        content: "Better stays, higher productivity for every business trip.",
      },
    ],
  }),
  component: HotelSearchPage,
});

const popoverCls = "w-auto rounded-[14px] border border-border bg-card p-0 shadow-float";

/* ------------------------------------------------------------------ Cells */

function CellBody({
  label,
  icon,
  value,
  sub,
  trailing,
  placeholder,
}: {
  label: string;
  icon: ReactNode;
  value: string;
  sub?: string | undefined;
  trailing?: ReactNode;
  placeholder?: boolean;
}) {
  return (
    <>
      <span className="eyebrow flex items-center gap-1.5 text-[10px] text-muted-foreground [&>svg]:size-3.5">
        {icon}
        {label}
      </span>
      <span className="flex min-w-0 items-center gap-2.5">
        <span
          className={cn(
            "truncate text-[18px] font-bold tracking-[-0.02em]",
            placeholder && "font-semibold text-muted-foreground",
          )}
        >
          {value}
        </span>
        {trailing}
      </span>
      {sub ? <span className="text-[12px] text-muted-foreground">{sub}</span> : null}
    </>
  );
}

const cellCls =
  "flex min-w-0 flex-1 flex-col justify-center gap-1.5 bg-card px-5 py-4 text-left transition-colors hover:bg-surface data-[state=open]:bg-surface";

function DestinationField({
  value,
  onChange,
  invalid,
}: {
  value: string;
  onChange: (city: string) => void;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const matches = hotelCities.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setQuery("");
      }}
    >
      <PopoverTrigger className={cn(cellCls, invalid && "bg-danger-bg")} aria-label="Choose destination">
        <CellBody
          label="Destination"
          icon={<MapPin />}
          value={value || "Where are you going?"}
          placeholder={!value}
          trailing={
            value ? (
              <span
                role="button"
                tabIndex={0}
                aria-label="Clear destination"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    onChange("");
                  }
                }}
                className="shrink-0 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </span>
            ) : null
          }
        />
      </PopoverTrigger>
      <PopoverContent align="start" className={cn(popoverCls, "w-[340px]")}>
        <div className="flex items-center gap-2 border-b border-border px-4">
          <Search className="size-4 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city"
            aria-label="Search city"
            className="h-12 w-full bg-transparent text-[14px] outline-none placeholder:text-muted-foreground"
          />
        </div>
        <ul className="max-h-[280px] overflow-y-auto p-1.5" role="listbox">
          {matches.length ? (
            matches.map((c) => (
              <li key={c.name}>
                <button
                  role="option"
                  aria-selected={c.name === value}
                  onClick={() => {
                    onChange(c.name);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface",
                    c.name === value && "bg-brand-50",
                  )}
                >
                  <span className="flex size-8 items-center justify-center rounded-lg bg-muted">
                    <MapPin className="size-4" />
                  </span>
                  <span>
                    <span className="block text-[14px] font-semibold text-ink">{c.short}</span>
                    <span className="block text-[12px] text-muted-foreground">{c.country}</span>
                  </span>
                </button>
              </li>
            ))
          ) : (
            <li className="px-3 py-6 text-center text-[13px] text-muted-foreground">No matching cities</li>
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function DatesField({
  stop,
  onChange,
  minDate,
  invalid,
}: {
  stop: Stop;
  onChange: (checkIn: string, checkOut: string) => void;
  minDate: Date;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<DateRange | undefined>();
  const nights = nightsBetween(stop.checkIn, stop.checkOut);

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        setRange(o ? { from: parseDay(stop.checkIn), to: parseDay(stop.checkOut) } : undefined);
      }}
    >
      <PopoverTrigger
        className={cn("grid gap-px bg-border text-left lg:col-span-2 sm:grid-cols-2", invalid && "[&>span]:bg-danger-bg")}
        aria-label="Choose check-in and check-out dates"
      >
        <span className={cellCls}>
          <CellBody label="Check-in" icon={<CalendarDays />} value={formatDay(stop.checkIn)} />
        </span>
        <span className={cellCls}>
          <CellBody
            label="Check-out"
            icon={<CalendarDays />}
            value={formatDay(stop.checkOut)}
            sub={nights > 0 ? `${nights} night${nights > 1 ? "s" : ""}` : undefined}
          />
        </span>
      </PopoverTrigger>
      <PopoverContent align="start" className={popoverCls}>
        <Calendar
          mode="range"
          numberOfMonths={2}
          defaultMonth={range?.from ?? minDate}
          selected={range}
          disabled={{ before: minDate }}
          onSelect={(r, day) => {
            // Start a fresh range when a full range is already picked.
            const next = range?.from && range?.to ? { from: day, to: undefined } : r;
            setRange(next);
            if (next?.from && next?.to && next.to > next.from) {
              onChange(toISO(next.from), toISO(next.to));
              setOpen(false);
            }
          }}
        />
        <p className="border-t border-border px-4 py-2.5 text-[12.5px] text-muted-foreground">
          {range?.from && !range?.to ? "Now pick your check-out date." : "Pick your check-in date."}
        </p>
      </PopoverContent>
    </Popover>
  );
}

function Stepper({
  label,
  sub,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  sub: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  const btn =
    "flex size-8 items-center justify-center rounded-full border border-border text-ink transition-colors hover:border-brand disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div className="flex items-center justify-between gap-6 py-3">
      <div>
        <p className="text-[14px] font-semibold text-ink">{label}</p>
        <p className="text-[12px] text-muted-foreground">{sub}</p>
      </div>
      <div className="flex items-center gap-3">
        <button className={btn} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`Fewer ${label}`}>
          <Minus className="size-3.5" />
        </button>
        <span className="w-5 text-center text-[15px] font-bold" aria-live="polite">
          {value}
        </span>
        <button className={btn} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`More ${label}`}>
          <Plus className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function GuestsField({
  value,
  onChange,
}: {
  value: Pick<HotelSearch, "rooms" | "adults" | "children">;
  onChange: (v: Pick<HotelSearch, "rooms" | "adults" | "children">) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={cellCls} aria-label="Choose rooms and guests">
        <CellBody
          label="Rooms & Guests"
          icon={<User />}
          value={guestsLabel(value)}
          trailing={<ChevronDown className="size-4 shrink-0 text-secondary-foreground" />}
        />
      </PopoverTrigger>
      <PopoverContent align="end" className={cn(popoverCls, "w-[300px] px-5 pt-2 pb-4")}>
        <div className="divide-y divide-divider">
          <Stepper
            label="Rooms"
            sub="Max 5"
            value={value.rooms}
            min={1}
            max={Math.min(5, value.adults)}
            onChange={(rooms) => onChange({ ...value, rooms })}
          />
          <Stepper
            label="Adults"
            sub="Age 12+"
            value={value.adults}
            min={Math.max(1, value.rooms)}
            max={10}
            onChange={(adults) => onChange({ ...value, adults })}
          />
          <Stepper
            label="Children"
            sub="Age 0–11"
            value={value.children}
            min={0}
            max={6}
            onChange={(children) => onChange({ ...value, children })}
          />
        </div>
        <Button size="sm" className="mt-3 w-full" onClick={() => setOpen(false)}>
          Done
        </Button>
      </PopoverContent>
    </Popover>
  );
}

/* ------------------------------------------------------------------- Page */

type Advanced = {
  stars: number[];
  maxPrice: number;
  amenities: string[];
  distance: string;
  chain: string;
  property: string;
  hotelName: string;
};

const defaultAdvanced: Advanced = {
  stars: [],
  maxPrice: PRICE_LIMIT,
  amenities: ["Breakfast included", "Free Wi-Fi"],
  distance: "15",
  chain: "any",
  property: "any",
  hotelName: "",
};

function HotelSearchPage() {
  const navigate = useNavigate();
  const incoming = Route.useSearch();
  const [initial] = useState(() => (incoming.stops ? validateHotelSearch(incoming) : defaultSearch()));

  const [mode, setMode] = useState<SearchMode>(initial.mode);
  const [stops, setStops] = useState<Stop[]>(initial.stops);
  const [guests, setGuests] = useState({ rooms: initial.rooms, adults: initial.adults, children: initial.children });
  const [business, setBusiness] = useState(initial.business);
  const [preferred, setPreferred] = useState(initial.preferred);
  const [inPolicy, setInPolicy] = useState(initial.inPolicy);
  const [advanced, setAdvanced] = useState(false);
  const [adv, setAdv] = useState<Advanced>({ ...defaultAdvanced, stars: initial.stars, maxPrice: initial.maxPrice });
  const [errors, setErrors] = useState<string[]>([]);
  const today = startOfDay(new Date());

  const updateStop = (i: number, patch: Partial<Stop>) => {
    setStops((prev) => prev.map((s, j) => (j === i ? { ...s, ...patch } : s)));
    setErrors([]);
  };

  const changeMode = (next: SearchMode) => {
    setErrors([]);
    setMode(next);
    setStops((prev) => {
      const first = prev[0]!;
      if (next === "near") return [{ ...first, city: NEAR_ME }];
      const restored = first.city === NEAR_ME ? { ...first, city: hotelCities[0]!.name } : first;
      if (next === "city") return [restored];
      // multi: keep what's there and make sure there are at least two stops
      const list = [restored, ...prev.slice(1)];
      if (list.length < 2) list.push(defaultStop("", parseDay(restored.checkOut)));
      return list;
    });
  };

  const addStop = () => {
    setStops((prev) => [...prev, defaultStop("", parseDay(prev[prev.length - 1]!.checkOut))]);
  };

  const validate = () => {
    const problems: string[] = [];
    stops.forEach((s, i) => {
      const where = stops.length > 1 ? `City ${i + 1}: ` : "";
      if (!s.city) problems.push(`${where}choose a destination.`);
      const nights = nightsBetween(s.checkIn, s.checkOut);
      if (nights < 1) problems.push(`${where}check-out must be after check-in.`);
      if (nights > 30) problems.push(`${where}stays are limited to 30 nights.`);
      const prev = stops[i - 1];
      if (prev && s.checkIn < prev.checkOut) problems.push(`${where}check-in can't be before the previous city's check-out.`);
    });
    setErrors(problems);
    return problems.length === 0;
  };

  const onSearch = () => {
    if (!validate()) return;
    const search: HotelSearch = {
      mode,
      stops,
      stop: 0,
      ...guests,
      business,
      preferred,
      inPolicy,
      stars: adv.stars,
      maxPrice: adv.maxPrice,
    };
    navigate({ to: "/hotels/results", search });
  };

  const stopInvalid = (i: number) => {
    const s = stops[i]!;
    return { city: errors.length > 0 && !s.city, dates: errors.length > 0 && nightsBetween(s.checkIn, s.checkOut) < 1 };
  };

  return (
    <SearchShell
      tab="hotel"
      user={{ initials: "RR", name: "Richard" }}
      image={hotelRoom}
      kicker="Corporate rates"
      headline="Book a hotel"
      tagline="Find policy-compliant stays at your company rates, worldwide."
      benefits={[
        { icon: "policy", title: "Policy Compliant Stays", sub: "Stay within company policy" },
        { icon: "fare", title: "Exclusive Corporate Rates", sub: "Negotiated hotel rates" },
        { icon: "flex", title: "Flexible Booking Options", sub: "Free cancellation where available" },
        { icon: "support", title: "24/7 Travel Support", sub: "We're here for you" },
      ]}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PillTabs
          style="solid"
          value={mode}
          onChange={changeMode}
          options={[
            { value: "city", label: "City Search" },
            { value: "near", label: "Near Me" },
            { value: "multi", label: "Multiple Cities" },
          ]}
        />
        <TravelPolicyButton kind="hotel" />
      </div>

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-stretch">
        <div className="flex-1 space-y-3">
          {stops.map((stop, i) => {
            const bad = stopInvalid(i);
            const prevOut = i > 0 ? parseDay(stops[i - 1]!.checkOut) : undefined;
            return (
              <div key={i}>
                {mode === "multi" ? (
                  <p className="mb-1.5 text-[12px] font-semibold text-muted-foreground">City {i + 1}</p>
                ) : null}
                <div className="grid gap-px overflow-hidden rounded-[14px] border border-border bg-border lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
                  {mode === "near" ? (
                    <div className={cn(cellCls, "hover:bg-card")}>
                      <CellBody
                        label="Destination"
                        icon={<LocateFixed />}
                        value={NEAR_ME}
                        sub="Hotels within 5 km of you"
                      />
                    </div>
                  ) : (
                    <DestinationField
                      value={stop.city}
                      invalid={bad.city}
                      onChange={(city) => updateStop(i, { city })}
                    />
                  )}
                  <DatesField
                    stop={stop}
                    invalid={bad.dates}
                    minDate={prevOut && prevOut > today ? prevOut : today}
                    onChange={(checkIn, checkOut) => updateStop(i, { checkIn, checkOut })}
                  />
                  {i === 0 ? (
                    <GuestsField value={guests} onChange={setGuests} />
                  ) : (
                    <button
                      onClick={() => setStops((prev) => prev.filter((_, j) => j !== i))}
                      disabled={stops.length <= 2}
                      className="flex items-center justify-center gap-2 bg-card px-5 py-4 text-[13.5px] font-semibold text-secondary-foreground transition-colors hover:bg-surface hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-secondary-foreground"
                    >
                      <Trash2 className="size-4" /> Remove city
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {mode === "multi" && stops.length < MAX_STOPS ? (
            <button
              onClick={addStop}
              className="flex items-center gap-1.5 text-[13.5px] font-semibold text-ink underline decoration-lime-500 decoration-2 underline-offset-4 hover:decoration-ink"
            >
              <Plus className="size-4" /> Add another city
            </button>
          ) : null}
        </div>
        <Button
          size="lg"
          className={cn(
            "h-auto min-h-[56px] w-full shrink-0 rounded-[14px] lg:w-[200px]",
            mode === "multi" && "lg:mt-[22px] lg:self-start lg:py-6",
          )}
          icon={<ArrowRight className="size-5" />}
          onClick={onSearch}
        >
          Search Hotels
        </Button>
      </div>

      {errors.length ? (
        <div role="alert" className="mt-3 flex gap-2.5 rounded-xl bg-danger-bg px-4 py-3 text-[13.5px] text-destructive">
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <ul className="space-y-0.5">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-5">
        <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
          <Checkbox checked={business} onChange={setBusiness} label="Business trip" />
          <Checkbox checked={preferred} onChange={setPreferred} label="Company preferred hotels" />
          <Checkbox checked={inPolicy} onChange={setInPolicy} label="Show hotels within policy" />
        </div>
        <button
          onClick={() => setAdvanced((a) => !a)}
          aria-expanded={advanced}
          aria-controls="hotel-advanced-search"
          className="flex items-center gap-1.5 text-[14px] font-semibold text-ink underline decoration-lime-500 decoration-2 underline-offset-4 hover:decoration-ink"
        >
          Advanced Search
          <ChevronDown className={cn("size-4 transition-transform duration-200", advanced && "rotate-180")} />
        </button>
      </div>

      {advanced ? <AdvancedSearch value={adv} onChange={setAdv} /> : null}
    </SearchShell>
  );
}

/* ---------------------------------------------------------- Advanced search */

const starOptions = [3, 4, 5];
const amenityOptions = [
  "Free cancellation",
  "Breakfast included",
  "Free Wi-Fi",
  "Airport transfer",
  "Gym",
  "Parking",
  "Meeting rooms",
  "Pay at hotel",
];

function toggleIn<T>(list: T[], item: T) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function FilterLabel({ children }: { children: ReactNode }) {
  return <span className="eyebrow block text-[10.5px] text-muted-foreground">{children}</span>;
}

function AdvancedSearch({ value: f, onChange }: { value: Advanced; onChange: (v: Advanced) => void }) {
  const set = <K extends keyof Advanced>(key: K, v: Advanced[K]) => onChange({ ...f, [key]: v });
  const anyPrice = f.maxPrice >= PRICE_LIMIT;

  return (
    <div
      id="hotel-advanced-search"
      className="mt-5 rounded-[14px] border border-border bg-surface p-5 animate-in fade-in slide-in-from-top-2 duration-200"
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <div>
          <FilterLabel>Star rating</FilterLabel>
          <div className="mt-2.5 flex gap-2">
            {starOptions.map((s) => {
              const on = f.stars.includes(s);
              return (
                <button
                  key={s}
                  onClick={() => set("stars", toggleIn(f.stars, s))}
                  aria-pressed={on}
                  className={cn(
                    "flex h-9 items-center gap-1 rounded-lg border px-3 text-[13px] font-semibold transition-colors",
                    on ? "border-brand bg-brand text-white" : "border-border bg-card text-ink hover:border-brand",
                  )}
                >
                  {s} <Star className={cn("size-3.5", on ? "fill-lime-300 text-lime-300" : "fill-current")} />
                </button>
              );
            })}
          </div>
          <p className={cn("mt-2 text-[12px]", f.stars.includes(5) ? "text-warning" : "text-muted-foreground")}>
            {f.stars.includes(5) ? "5★ stays need VP approval." : f.stars.length ? "" : "Any star rating"}
          </p>
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <FilterLabel>Max price / night</FilterLabel>
            <span className="text-[14px] font-bold text-ink">{anyPrice ? "Any" : `USD ${f.maxPrice}`}</span>
          </div>
          <input
            type="range"
            min={60}
            max={PRICE_LIMIT}
            step={10}
            value={f.maxPrice}
            onChange={(e) => set("maxPrice", Number(e.target.value))}
            aria-label="Maximum price per night"
            className="mt-3.5 w-full accent-[var(--color-brand)]"
          />
          <p className={cn("mt-1 text-[12px]", f.maxPrice > POLICY_CAP ? "text-warning" : "text-muted-foreground")}>
            {f.maxPrice > POLICY_CAP
              ? `Rates above USD ${POLICY_CAP} need approval in Tier 1 cities.`
              : `Within the USD ${POLICY_CAP} Tier 1 policy cap.`}
          </p>
        </div>

        <label className="block">
          <FilterLabel>Distance from venue</FilterLabel>
          <div className="mt-2">
            <Select value={f.distance} onChange={(e) => set("distance", e.target.value)}>
              <option value="2">Within 2 km</option>
              <option value="5">Within 5 km</option>
              <option value="10">Within 10 km</option>
              <option value="15">Within 15 km (policy)</option>
            </Select>
          </div>
        </label>

        <label className="block">
          <FilterLabel>Hotel name</FilterLabel>
          <input
            value={f.hotelName}
            onChange={(e) => set("hotelName", e.target.value)}
            placeholder="e.g. Rove Downtown"
            className="mt-2 h-11 w-full rounded-lg border border-border bg-card px-3 text-[14px] outline-none placeholder:text-muted-foreground focus:border-brand"
          />
        </label>

        <label className="block">
          <FilterLabel>Hotel chain</FilterLabel>
          <div className="mt-2">
            <Select value={f.chain} onChange={(e) => set("chain", e.target.value)}>
              <option value="any">Any preferred chain</option>
              <option value="rove">Rove Hotels</option>
              <option value="taj">Taj Hotels</option>
              <option value="hilton">Hilton</option>
              <option value="hyatt">Hyatt</option>
            </Select>
          </div>
        </label>

        <label className="block">
          <FilterLabel>Property type</FilterLabel>
          <div className="mt-2">
            <Select value={f.property} onChange={(e) => set("property", e.target.value)}>
              <option value="any">Any type</option>
              <option value="hotel">Hotel</option>
              <option value="apartment">Serviced apartment</option>
              <option value="resort">Business resort</option>
            </Select>
          </div>
        </label>

        <div className="md:col-span-2">
          <FilterLabel>Amenities</FilterLabel>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {amenityOptions.map((a) => {
              const on = f.amenities.includes(a);
              return (
                <button
                  key={a}
                  onClick={() => set("amenities", toggleIn(f.amenities, a))}
                  aria-pressed={on}
                  className={cn(
                    "h-8 rounded-full border px-3 text-[12.5px] font-semibold transition-colors",
                    on
                      ? "border-brand bg-brand-50 text-brand"
                      : "border-border bg-card text-secondary-foreground hover:border-brand",
                  )}
                >
                  {a}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
        <p className="text-[12.5px] text-muted-foreground">Star rating and price carry over to the results.</p>
        <button
          onClick={() => onChange(defaultAdvanced)}
          className="flex items-center gap-1.5 text-[13px] font-semibold text-secondary-foreground hover:text-ink"
        >
          <RotateCcw className="size-3.5" /> Reset filters
        </button>
      </div>
    </div>
  );
}
