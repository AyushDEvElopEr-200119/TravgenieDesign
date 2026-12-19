import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { addDays, startOfDay } from "date-fns";
import {
  ArrowLeftRight,
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronDown,
  CircleAlert,
  PlaneLanding,
  PlaneTakeoff,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import skyClouds from "@/assets/sky-clouds.jpg";
import { SearchShell } from "@/components/layout/SearchShell";
import { TravelPolicyButton } from "@/components/policy/TravelPolicyButton";
import {
  CellBody,
  Counter,
  DatePicker,
  DateRangePicker,
  PlacePicker,
  cellCls,
  popoverCls,
  popoverPlacement,
  type PlaceOption,
} from "@/components/search/SearchFields";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button, Checkbox, PillTabs } from "@/components/ui/primitives";
import {
  MAX_LEGS,
  airports,
  cabinLabel,
  cabins,
  defaultFlightSearch,
  findAirport,
  formatDay,
  parseDay,
  toISO,
  travellerCount,
  travellersLabel,
  validateFlightSearch,
  type FlightSearch,
  type Leg,
  type TripType,
} from "@/lib/flightSearch";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/flights/")({
  // Optional params let "Modify Search" on the results page reopen this form pre-filled.
  validateSearch: (raw: Record<string, unknown>) => raw as Partial<FlightSearch>,
  head: () => ({
    meta: [
      { title: "Flight Search | TravGenie Corporate Travel" },
      {
        name: "description",
        content:
          "Search corporate flights with negotiated fares, policy checks and flexible booking between Muscat, Dubai and beyond.",
      },
      { property: "og:title", content: "Flight Search | TravGenie" },
      {
        property: "og:description",
        content: "Business travel made simple: better choices, greater control.",
      },
    ],
  }),
  component: FlightSearchPage,
});

const airportOptions: PlaceOption[] = airports.map((a) => ({
  value: a.code,
  title: `${a.city} (${a.code})`,
  sub: `${a.name}, ${a.country}`,
  badge: a.code,
}));

const MAX_TRAVELLERS = 9;

/* ------------------------------------------------------------------ Fields */

function AirportField({
  label,
  icon,
  code,
  onChange,
  invalid,
  className,
}: {
  label: string;
  icon: React.ReactNode;
  code: string;
  onChange: (code: string) => void;
  invalid?: boolean | undefined;
  className?: string | undefined;
}) {
  const a = findAirport(code);
  return (
    <PlacePicker
      label={label}
      icon={icon}
      value={a?.city ?? ""}
      sub={a ? `${a.code} · ${a.name}` : undefined}
      placeholder={label === "From" ? "Leaving from" : "Going to"}
      searchLabel="City or airport code"
      options={airportOptions}
      onChange={onChange}
      invalid={invalid}
      className={className}
    />
  );
}

/** From / To pair with the swap button between them. */
function RouteFields({
  leg,
  onChange,
  invalidFrom,
  invalidTo,
}: {
  leg: Leg;
  onChange: (patch: Partial<Leg>) => void;
  invalidFrom?: boolean | undefined;
  invalidTo?: boolean | undefined;
}) {
  const [turns, setTurns] = useState(0);
  return (
    <div className="relative grid gap-px bg-border sm:grid-cols-2 lg:col-span-2">
      <AirportField
        label="From"
        icon={<PlaneTakeoff />}
        code={leg.from}
        onChange={(from) => onChange({ from })}
        invalid={invalidFrom}
        className="sm:pr-9"
      />
      <AirportField
        label="To"
        icon={<PlaneLanding />}
        code={leg.to}
        onChange={(to) => onChange({ to })}
        invalid={invalidTo}
        className="sm:pl-9"
      />
      <button
        onClick={() => {
          onChange({ from: leg.to, to: leg.from });
          setTurns((t) => t + 1);
        }}
        aria-label="Swap origin and destination"
        className="absolute top-1/2 left-1/2 z-10 hidden size-11 items-center justify-center rounded-full border-4 border-card bg-lime-400 text-ink transition-transform duration-300 ease-out hover:bg-lime-300 sm:flex"
        style={{ transform: `translate(-50%,-50%) rotate(${turns * 180}deg)` }}
      >
        <ArrowLeftRight className="size-4" />
      </button>
    </div>
  );
}

type Travellers = Pick<FlightSearch, "adults" | "children" | "infants" | "cabin">;

function TravellersField({ value, onChange }: { value: Travellers; onChange: (v: Travellers) => void }) {
  const [open, setOpen] = useState(false);
  const total = travellerCount(value);
  const room = MAX_TRAVELLERS - total;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={cellCls} aria-label="Choose travellers and cabin class">
        <CellBody
          label="Travellers & Class"
          icon={<User />}
          value={travellersLabel(value)}
          sub={cabinLabel(value.cabin)}
          trailing={<ChevronDown className="ml-auto size-4 shrink-0 text-secondary-foreground" />}
        />
      </PopoverTrigger>
      <PopoverContent
        {...popoverPlacement}
        align="end"
        className={cn(popoverCls, "w-[min(560px,calc(100vw-24px))] px-5 pt-3 pb-3")}
      >
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          <div>
            <p className="text-[13px] font-semibold text-ink">Travellers</p>
            <div className="divide-y divide-divider">
              <Counter
                label="Adults"
                sub="Age 12+"
                value={value.adults}
                min={Math.max(1, value.infants)}
                max={value.adults + room}
                onChange={(adults) => onChange({ ...value, adults })}
              />
              <Counter
                label="Children"
                sub="Age 2–11"
                value={value.children}
                min={0}
                max={value.children + room}
                onChange={(children) => onChange({ ...value, children })}
              />
              <Counter
                label="Infants"
                sub="Under 2, on lap"
                value={value.infants}
                min={0}
                max={Math.min(value.adults, value.infants + room)}
                onChange={(infants) => onChange({ ...value, infants })}
              />
            </div>
            <p className="mt-1 text-[11.5px] text-muted-foreground">
              Up to {MAX_TRAVELLERS} travellers, one infant per adult.
            </p>
          </div>
          <div>
            <p className="mb-1.5 text-[13px] font-semibold text-ink">Cabin class</p>
            <div role="radiogroup" aria-label="Cabin class" className="space-y-0.5">
              {cabins.map((c) => {
                const on = value.cabin === c.value;
                return (
                  <button
                    key={c.value}
                    role="radio"
                    aria-checked={on}
                    onClick={() => onChange({ ...value, cabin: c.value })}
                    className={cn(
                      "flex w-full items-start justify-between gap-3 rounded-lg px-3 py-1.5 text-left transition-colors",
                      on ? "bg-brand-50" : "hover:bg-surface",
                    )}
                  >
                    <span>
                      <span className="block text-[14px] font-semibold text-ink">{c.label}</span>
                      {c.note ? <span className="block text-[11.5px] leading-snug text-warning">{c.note}</span> : null}
                    </span>
                    {on ? <Check className="mt-0.5 size-4 shrink-0 text-brand" /> : null}
                  </button>
                );
              })}
            </div>
            <Button size="sm" className="mt-2 w-full" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function DateCell({ label, iso, sub }: { label: string; iso: string; sub?: string }) {
  return (
    <CellBody
      label={label}
      icon={<CalendarDays />}
      value={formatDay(iso, "EEE, d MMM")}
      sub={sub ?? formatDay(iso, "yyyy")}
    />
  );
}

/* ------------------------------------------------------------------- Page */

function FlightSearchPage() {
  const navigate = useNavigate();
  const incoming = Route.useSearch();
  const [initial] = useState(() => (incoming.legs ? validateFlightSearch(incoming) : defaultFlightSearch()));

  const [trip, setTrip] = useState<TripType>(initial.trip);
  const [legs, setLegs] = useState<Leg[]>(initial.legs);
  const [returnDate, setReturnDate] = useState(initial.returnDate);
  const [travellers, setTravellers] = useState<Travellers>({
    adults: initial.adults,
    children: initial.children,
    infants: initial.infants,
    cabin: initial.cabin,
  });
  const [direct, setDirect] = useState(initial.direct);
  const [corporate, setCorporate] = useState(initial.corporate);
  const [nearby, setNearby] = useState(initial.nearby);
  const [errors, setErrors] = useState<string[]>([]);
  const today = startOfDay(new Date());

  const updateLeg = (i: number, patch: Partial<Leg>) => {
    setLegs((prev) => prev.map((l, j) => (j === i ? { ...l, ...patch } : l)));
    setErrors([]);
  };

  const changeTrip = (next: TripType) => {
    setErrors([]);
    setTrip(next);
    const first = legs[0]!;
    if (next === "round" && returnDate < first.date) {
      setReturnDate(toISO(addDays(parseDay(first.date)!, 3)));
    }
    if (next === "multi" && legs.length < 2) {
      setLegs([first, { from: first.to, to: "", date: toISO(addDays(parseDay(first.date)!, 2)) }]);
    }
    if (next !== "multi") setLegs([first]);
  };

  const addLeg = () => {
    setLegs((prev) => {
      const last = prev[prev.length - 1]!;
      return [...prev, { from: last.to, to: "", date: toISO(addDays(parseDay(last.date)!, 2)) }];
    });
  };

  const validate = () => {
    const problems: string[] = [];
    const active = trip === "multi" ? legs : legs.slice(0, 1);
    active.forEach((l, i) => {
      const where = active.length > 1 ? `Flight ${i + 1}: ` : "";
      if (!l.from) problems.push(`${where}choose where you're flying from.`);
      if (!l.to) problems.push(`${where}choose where you're flying to.`);
      if (l.from && l.from === l.to) problems.push(`${where}origin and destination must be different.`);
      if (l.date < toISO(today)) problems.push(`${where}the departure date is in the past.`);
      const prev = active[i - 1];
      if (prev && l.date < prev.date) problems.push(`${where}can't depart before the previous flight.`);
    });
    if (trip === "round" && returnDate < legs[0]!.date) problems.push("The return date must be on or after departure.");
    setErrors(problems);
    return problems.length === 0;
  };

  const onSearch = () => {
    if (!validate()) return;
    const search: FlightSearch = {
      trip,
      legs: trip === "multi" ? legs : legs.slice(0, 1),
      returnDate,
      leg: 0,
      ...travellers,
      direct,
      corporate,
      nearby,
    };
    navigate({ to: "/flights/results", search });
  };

  const showErrors = errors.length > 0;
  const legInvalid = (l: Leg) => ({
    from: showErrors && (!l.from || l.from === l.to),
    to: showErrors && (!l.to || l.from === l.to),
  });

  const first = legs[0]!;

  return (
    <SearchShell
      tab="flight"
      user={{ initials: "RR", name: "Richard" }}
      image={skyClouds}
      kicker="Corporate fares"
      headline="Book a flight"
      tagline="Search negotiated corporate fares for domestic and international flights."
      benefits={[
        { icon: "policy", title: "Policy Compliant Travel", sub: "Stay within company policy" },
        { icon: "fare", title: "Best Corporate Fares", sub: "Exclusive negotiated rates" },
        { icon: "flex", title: "Flexible Booking", sub: "Free changes where allowed" },
        { icon: "support", title: "24/7 Support", sub: "We're here for you" },
      ]}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PillTabs
          style="solid"
          value={trip}
          onChange={changeTrip}
          options={[
            { value: "one-way", label: "One Way" },
            { value: "round", label: "Round Trip" },
            { value: "multi", label: "Multi City" },
          ]}
        />
        <TravelPolicyButton kind="flight" />
      </div>

      {trip === "multi" ? (
        <div className="mt-5 space-y-3">
          {legs.map((leg, i) => {
            const bad = legInvalid(leg);
            const prevDate = i > 0 ? parseDay(legs[i - 1]!.date) : undefined;
            return (
              <div key={i}>
                <p className="mb-1.5 text-[12px] font-semibold text-muted-foreground">Flight {i + 1}</p>
                <div className="grid gap-px overflow-hidden rounded-[14px] border border-border bg-border lg:grid-cols-[1fr_1fr_1fr_1.1fr]">
                  <RouteFields
                    leg={leg}
                    onChange={(p) => updateLeg(i, p)}
                    invalidFrom={bad.from}
                    invalidTo={bad.to}
                  />
                  <DatePicker
                    ariaLabel={`Choose departure date for flight ${i + 1}`}
                    value={parseDay(leg.date)}
                    minDate={prevDate && prevDate > today ? prevDate : today}
                    onChange={(d) => updateLeg(i, { date: toISO(d) })}
                    trigger={<DateCell label="Departure" iso={leg.date} />}
                  />
                  {i === 0 ? (
                    <TravellersField value={travellers} onChange={setTravellers} />
                  ) : (
                    <button
                      onClick={() => setLegs((prev) => prev.filter((_, j) => j !== i))}
                      disabled={legs.length <= 2}
                      className="flex items-center justify-center gap-2 bg-card px-5 py-4 text-[13.5px] font-semibold text-secondary-foreground transition-colors hover:bg-surface hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-secondary-foreground"
                    >
                      <Trash2 className="size-4" /> Remove flight
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {legs.length < MAX_LEGS ? (
            <button
              onClick={addLeg}
              className="flex items-center gap-1.5 text-[13.5px] font-semibold text-ink underline decoration-lime-500 decoration-2 underline-offset-4 hover:decoration-ink"
            >
              <Plus className="size-4" /> Add another flight
            </button>
          ) : null}
        </div>
      ) : (
        <div className="mt-5 grid gap-px overflow-hidden rounded-[14px] border border-border bg-border lg:grid-cols-[1fr_1fr_1fr_1fr_1.1fr]">
          <RouteFields
            leg={first}
            onChange={(p) => updateLeg(0, p)}
            invalidFrom={legInvalid(first).from}
            invalidTo={legInvalid(first).to}
          />
          {trip === "round" ? (
            <DateRangePicker
              ariaLabel="Choose departure and return dates"
              from={parseDay(first.date)}
              to={parseDay(returnDate)}
              minDate={today}
              hintStart="Pick your departure date"
              hintEnd="Now pick your return date"
              onChange={(a, b) => {
                updateLeg(0, { date: toISO(a) });
                setReturnDate(toISO(b));
              }}
              className="grid gap-px bg-border text-left sm:grid-cols-2 lg:col-span-2"
              trigger={
                <>
                  <span className={cellCls}>
                    <DateCell label="Departure" iso={first.date} />
                  </span>
                  <span className={cellCls}>
                    <DateCell label="Return" iso={returnDate} />
                  </span>
                </>
              }
            />
          ) : (
            <>
              <DatePicker
                ariaLabel="Choose departure date"
                value={parseDay(first.date)}
                minDate={today}
                onChange={(d) => updateLeg(0, { date: toISO(d) })}
                trigger={<DateCell label="Departure" iso={first.date} />}
              />
              <button className={cellCls} onClick={() => changeTrip("round")} aria-label="Add a return flight">
                <CellBody
                  label="Return"
                  icon={<CalendarPlus />}
                  value="Add return"
                  sub="Save with a round trip"
                  placeholder
                />
              </button>
            </>
          )}
          <TravellersField value={travellers} onChange={setTravellers} />
        </div>
      )}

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
          <Checkbox checked={direct} onChange={setDirect} label="Direct flights only" />
          <Checkbox checked={corporate} onChange={setCorporate} label="Show corporate fares only" />
          <Checkbox checked={nearby} onChange={setNearby} label="Include nearby airports" />
        </div>
        <Button size="lg" className="w-full sm:w-[260px]" icon={<ArrowRight className="size-5" />} onClick={onSearch}>
          Search Flights
        </Button>
      </div>
    </SearchShell>
  );
}

