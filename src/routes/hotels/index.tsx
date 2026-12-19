import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  MapPin,
  RotateCcw,
  Star,
  User,
  X,
} from "lucide-react";
import hotelRoom from "@/assets/hotel-room.jpg";
import { SearchShell } from "@/components/layout/SearchShell";
import { TravelPolicyButton } from "@/components/policy/TravelPolicyButton";
import { Button, Checkbox, PillTabs, Select } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/hotels/")({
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

function Cell({
  label,
  icon,
  value,
  trailing,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  trailing?: React.ReactNode;
}) {
  return (
    <button className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 bg-card px-5 py-4 text-left transition-colors hover:bg-surface">
      <span className="eyebrow flex items-center gap-1.5 text-[10px] text-muted-foreground [&>svg]:size-3.5">
        {icon}
        {label}
      </span>
      <span className="flex items-center gap-2.5">
        <span className="truncate text-[18px] font-bold tracking-[-0.02em]">{value}</span>
        {trailing}
      </span>
    </button>
  );
}

function HotelSearchPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("city");
  const [business, setBusiness] = useState(false);
  const [preferred, setPreferred] = useState(true);
  const [inPolicy, setInPolicy] = useState(true);
  const [advanced, setAdvanced] = useState(false);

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
          onChange={setMode}
          options={[
            { value: "city", label: "City Search" },
            { value: "near", label: "Near Me" },
            { value: "multi", label: "Multiple Cities" },
          ]}
        />
        <TravelPolicyButton kind="hotel" />
      </div>

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-stretch">
        <div className="grid flex-1 gap-px overflow-hidden rounded-[14px] border border-border bg-border lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <Cell
            label="Destination"
            icon={<MapPin />}
            value="Dubai, United Arab Emirates"
            trailing={<X className="size-4 shrink-0 text-muted-foreground hover:text-foreground" />}
          />
          <Cell label="Check-in" icon={<CalendarDays />} value="Tue, 12 Nov 2026" />
          <Cell label="Check-out" icon={<CalendarDays />} value="Fri, 15 Nov 2026" />
          <Cell
            label="Rooms & Guests"
            icon={<User />}
            value="1 Room, 1 Guest"
            trailing={<ChevronDown className="size-4 text-secondary-foreground" />}
          />
        </div>
        <Button
          size="lg"
          className="h-auto min-h-[56px] w-full shrink-0 rounded-[14px] lg:w-[200px]"
          icon={<ArrowRight className="size-5" />}
          onClick={() => navigate({ to: "/hotels/results" })}
        >
          Search Hotels
        </Button>
      </div>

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

      {advanced ? <AdvancedSearch /> : null}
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
const POLICY_CAP = 280;
const defaults = {
  stars: [3, 4],
  maxPrice: POLICY_CAP,
  amenities: ["Breakfast included", "Free Wi-Fi"],
  distance: "15",
  chain: "any",
  property: "any",
  hotelName: "",
};

function toggleIn<T>(list: T[], item: T) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function FilterLabel({ children }: { children: React.ReactNode }) {
  return <span className="eyebrow block text-[10.5px] text-muted-foreground">{children}</span>;
}

function AdvancedSearch() {
  const [f, setF] = useState(defaults);
  const set = <K extends keyof typeof defaults>(key: K, value: (typeof defaults)[K]) =>
    setF((prev) => ({ ...prev, [key]: value }));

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
          {f.stars.includes(5) ? <p className="mt-2 text-[12px] text-warning">5★ stays need VP approval.</p> : null}
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <FilterLabel>Max price / night</FilterLabel>
            <span className="text-[14px] font-bold text-ink">USD {f.maxPrice}</span>
          </div>
          <input
            type="range"
            min={60}
            max={400}
            step={10}
            value={f.maxPrice}
            onChange={(e) => set("maxPrice", Number(e.target.value))}
            aria-label="Maximum price per night"
            className="mt-3.5 w-full accent-[var(--color-brand)]"
          />
          <p className={cn("mt-1 text-[12px]", f.maxPrice > POLICY_CAP ? "text-warning" : "text-muted-foreground")}>
            {f.maxPrice > POLICY_CAP
              ? `Above the USD ${POLICY_CAP} Dubai cap, so it needs approval.`
              : `Within the USD ${POLICY_CAP} Dubai policy cap.`}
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
        <p className="text-[12.5px] text-muted-foreground">These filters apply when you search.</p>
        <button
          onClick={() => setF(defaults)}
          className="flex items-center gap-1.5 text-[13px] font-semibold text-secondary-foreground hover:text-ink"
        >
          <RotateCcw className="size-3.5" /> Reset filters
        </button>
      </div>
    </div>
  );
}
