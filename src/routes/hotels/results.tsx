import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Building2,
  CalendarDays,
  ChevronDown,
  Dumbbell,
  Heart,
  MapPin,
  Presentation,
  SearchX,
  ShipWheel,
  User,
  Utensils,
  Wifi,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Button,
  Card,
  Checkbox,
  Chip,
  PolicyBadge,
  RangeSlider,
  Stars,
  UnderlineTabs,
} from "@/components/ui/primitives";
import { amenityFilters, hotels } from "@/data/travel";
import {
  NEAR_ME,
  PRICE_LIMIT,
  formatDay,
  guestsLabel,
  hotelCities,
  nightsBetween,
  validateHotelSearch,
  type Stop,
} from "@/lib/hotelSearch";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/hotels/results")({
  validateSearch: validateHotelSearch,
  head: () => ({
    meta: [
      { title: "Hotel Results | TravGenie Corporate Travel" },
      {
        name: "description",
        content: "Company-preferred hotels with nightly corporate rates, policy badges and amenities.",
      },
      { property: "og:title", content: "Hotel Results | TravGenie" },
      {
        property: "og:description",
        content: "In-policy business stays at negotiated corporate rates.",
      },
    ],
  }),
  component: HotelResultsPage,
});

const amenityIcons: Record<string, typeof Wifi> = {
  "Free Wi-Fi": Wifi,
  "Breakfast Included": Utensils,
  "Airport Shuttle": ShipWheel,
  "Meeting Facilities": Presentation,
  Gym: Dumbbell,
};

function FilterSection({
  title,
  suffix,
  children,
}: {
  title: string;
  suffix?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-t border-dashed border-border pt-5 first:border-t-0 first:pt-0">
      <h3 className="eyebrow mb-3.5 text-[10.5px] text-muted-foreground">
        {title}
        {suffix ? <span className="tracking-normal normal-case"> {suffix}</span> : null}
      </h3>
      {children}
    </div>
  );
}

/** Hotels the demo data has for the city of a stop ("Near me" uses the whole list). */
function hotelsFor(stop: Stop) {
  if (stop.city === NEAR_ME) return hotels;
  return hotels.filter((h) => stop.city.toLowerCase().startsWith(h.city.toLowerCase()));
}

const shortCity = (city: string) => hotelCities.find((c) => c.name === city)?.short ?? city;

function HotelCard({ hotel, nights, rooms }: { hotel: (typeof hotels)[number]; nights: number; rooms: number }) {
  const [fav, setFav] = useState(false);
  return (
    <Card className="group flex flex-col overflow-hidden lift sm:flex-row">
      <div className="relative shrink-0 overflow-hidden sm:w-[280px]">
        <img
          src={hotel.image}
          alt={hotel.name}
          loading="lazy"
          className="h-[200px] w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-full"
        />
        <span className="absolute top-3 left-3">
          <PolicyBadge kind={hotel.policy} />
        </span>
        <button
          onClick={() => setFav((f) => !f)}
          aria-label={fav ? "Remove from favourites" : "Add to favourites"}
          className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-card/90 backdrop-blur"
        >
          <Heart className={cn("size-4 transition-colors", fav ? "fill-destructive text-destructive" : "text-ink")} />
        </button>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2.5 p-5">
        <Stars count={hotel.stars} />
        <h3 className="font-display text-[24px] leading-[1.02]">{hotel.name}</h3>
        <p className="flex items-center gap-1.5 text-[13.5px] font-medium text-secondary-foreground">
          <MapPin className="size-4" />
          {hotel.area} · {hotel.distanceKm} km from centre
        </p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {hotel.amenities.map((a) => (
            <Chip key={a}>{a}</Chip>
          ))}
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-4 border-t border-dashed border-border bg-surface p-5 sm:w-[200px] sm:flex-col sm:items-stretch sm:justify-center sm:border-t-0 sm:border-l">
        <div>
          <p className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground">USD</p>
          <p className="text-[34px] leading-none font-extrabold tracking-[-0.03em]">{hotel.price}</p>
          <p className="mt-1 text-[12px] text-muted-foreground">per night</p>
          <p className="mt-1.5 text-[12px] font-semibold text-secondary-foreground">
            USD {(hotel.price * nights * rooms).toLocaleString()} for {nights} night{nights > 1 ? "s" : ""}
            {rooms > 1 ? `, ${rooms} rooms` : ""}
          </p>
        </div>
        <Link to="/hotels/book">
          <Button className="w-[140px] sm:w-full">Select Room</Button>
        </Link>
      </div>
    </Card>
  );
}

type SortKey = "recommended" | "price" | "stars" | "distance";

function HotelResultsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const stop = search.stops[search.stop]!;
  const nights = Math.max(1, nightsBetween(stop.checkIn, stop.checkOut));

  const [policies, setPolicies] = useState<string[]>(() =>
    [search.inPolicy && "within", search.preferred && "preferred"].filter((x): x is string => !!x),
  );
  const [stars, setStars] = useState<number[]>(search.stars);
  const [price, setPrice] = useState<[number, number]>([0, search.maxPrice]);
  const [tab, setTab] = useState(search.mode === "near" ? "near" : "all");
  const [sort, setSort] = useState<SortKey>(search.mode === "near" ? "distance" : "recommended");

  const cityHotels = useMemo(() => hotelsFor(stop), [stop]);

  // Every filter except the tab, so tab counts reflect the sidebar filters.
  const filtered = useMemo(
    () =>
      cityHotels.filter((h) => {
        if (policies.includes("within") && h.policy !== "within") return false;
        if (policies.includes("preferred") && !h.preferred) return false;
        if (stars.length && !stars.includes(h.stars)) return false;
        return h.price >= price[0] && h.price <= price[1];
      }),
    [cityHotels, policies, stars, price],
  );

  const tabCount = {
    all: filtered.length,
    preferred: filtered.filter((h) => h.preferred).length,
    near: filtered.filter((h) => h.distanceKm <= 5).length,
  };

  const shown = useMemo(() => {
    const list = filtered.filter((h) =>
      tab === "preferred" ? h.preferred : tab === "near" ? h.distanceKm <= 5 : true,
    );
    const by: Record<SortKey, (a: (typeof hotels)[number], b: (typeof hotels)[number]) => number> = {
      recommended: (a, b) => Number(!!b.preferred) - Number(!!a.preferred) || b.rating - a.rating,
      price: (a, b) => a.price - b.price,
      stars: (a, b) => b.stars - a.stars || a.price - b.price,
      distance: (a, b) => a.distanceKm - b.distanceKm,
    };
    return [...list].sort(by[sort]);
  }, [filtered, tab, sort]);

  const policyOptions = [
    { id: "within", label: "Within Policy", count: cityHotels.filter((h) => h.policy === "within").length },
    { id: "preferred", label: "Company Preferred", count: cityHotels.filter((h) => h.preferred).length },
  ];
  const starOptions = [5, 4, 3].map((n) => ({ stars: n, count: cityHotels.filter((h) => h.stars === n).length }));

  const clearFilters = () => {
    setPolicies([]);
    setStars([]);
    setPrice([0, PRICE_LIMIT]);
    setTab("all");
  };

  return (
    <AppShell active="hotels" service="hotel" user={{ initials: "RR", name: "Richard" }}>
      <section className="relative overflow-hidden rounded-[18px] bg-brand p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:linear-gradient(to_left,black,transparent_70%)]" />
        <div className="relative flex flex-wrap items-center gap-x-8 gap-y-5">
          <div className="flex items-center gap-4">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-lime-400 text-ink">
              <MapPin className="size-5" />
            </span>
            <span>
              <span className="eyebrow block text-[10px] text-white/50">
                {search.mode === "multi" ? `Hotel Search · City ${search.stop + 1} of ${search.stops.length}` : "Hotel Search"}
              </span>
              <span className="font-display block text-[30px] leading-none sm:text-[34px]">
                {stop.city === NEAR_ME ? "Hotels near you" : stop.city}
              </span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[13px] font-semibold">
            <span className="flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-white/80">
              <CalendarDays className="size-4" /> {formatDay(stop.checkIn)}
            </span>
            <span className="flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-white/80">
              <CalendarDays className="size-4" /> {formatDay(stop.checkOut)}
            </span>
            <span className="flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-white/80">
              {nights} night{nights > 1 ? "s" : ""}
            </span>
            <span className="flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-white/80">
              <User className="size-4" /> {guestsLabel(search)}
            </span>
            {search.business ? (
              <span className="rounded-full bg-lime-400 px-3 py-1.5 text-ink">Business trip</span>
            ) : null}
          </div>
          <Link to="/hotels" search={search} className="ml-auto">
            <Button variant="lime">Modify Search</Button>
          </Link>
        </div>

        {search.mode === "multi" ? (
          <div className="relative mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Cities in this trip">
            {search.stops.map((s, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === search.stop}
                onClick={() => navigate({ to: "/hotels/results", search: { ...search, stop: i } })}
                className={cn(
                  "rounded-full border px-4 py-2 text-left text-[13px] transition-colors",
                  i === search.stop
                    ? "border-lime-400 bg-lime-400 text-ink"
                    : "border-white/15 text-white/80 hover:border-white/40",
                )}
              >
                <span className="font-semibold">
                  {i + 1}. {shortCity(s.city)}
                </span>
                <span className="ml-2 opacity-70">
                  {formatDay(s.checkIn, "d MMM")} – {formatDay(s.checkOut, "d MMM")}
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
            <button
              onClick={clearFilters}
              className="text-[13px] font-semibold text-secondary-foreground hover:text-ink"
            >
              Clear All
            </button>
          </div>

          <FilterSection title="Company Policy">
            <ul className="space-y-3">
              {policyOptions.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2">
                  <Checkbox
                    checked={policies.includes(p.id)}
                    onChange={() =>
                      setPolicies(
                        policies.includes(p.id)
                          ? policies.filter((n) => n !== p.id)
                          : [...policies, p.id],
                      )
                    }
                    label={p.label}
                  />
                  <span className="text-[12.5px] font-medium text-muted-foreground">{p.count}</span>
                </li>
              ))}
            </ul>
          </FilterSection>

          <FilterSection title="Price Range" suffix="(USD per night)">
            <p className="text-[13px] font-semibold">
              USD {price[0]} – USD {price[1]}
            </p>
            <RangeSlider label="Price per night" min={0} max={PRICE_LIMIT} value={price} onChange={setPrice} />
          </FilterSection>

          <FilterSection title="Star Rating">
            <ul className="space-y-3">
              {starOptions.map((s) => (
                <li key={s.stars} className="flex items-center justify-between gap-2">
                  <Checkbox
                    checked={stars.includes(s.stars)}
                    onChange={() =>
                      setStars(
                        stars.includes(s.stars) ? stars.filter((n) => n !== s.stars) : [...stars, s.stars],
                      )
                    }
                    label={<Stars count={s.stars} />}
                  />
                  <span className="text-[12.5px] font-medium text-muted-foreground">{s.count}</span>
                </li>
              ))}
            </ul>
          </FilterSection>

          <FilterSection title="Amenities">
            <ul className="space-y-3">
              {amenityFilters.map((a) => {
                const Icon = amenityIcons[a.name] ?? Building2;
                return (
                  <li key={a.name} className="flex items-center justify-between gap-2 text-[14px] font-medium">
                    <span className="flex items-center gap-2.5">
                      <span className="flex size-7 items-center justify-center rounded-lg bg-muted">
                        <Icon className="size-4" />
                      </span>
                      {a.name}
                    </span>
                    <span className="text-[12.5px] text-muted-foreground">{a.count}</span>
                  </li>
                );
              })}
            </ul>
            <Button variant="link" className="mt-4 text-[13px]">
              Show more
            </Button>
          </FilterSection>
        </Card>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-full border border-border bg-card py-1 pr-1 pl-2">
            <UnderlineTabs
              value={tab}
              onChange={setTab}
              options={[
                { value: "all", label: `All Hotels (${tabCount.all})` },
                { value: "preferred", label: `Company Preferred (${tabCount.preferred})` },
                { value: "near", label: `Within 5 km (${tabCount.near})` },
              ]}
            />
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-medium text-muted-foreground">Sort by</span>
              <span className="relative">
                <select
                  aria-label="Sort by"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="h-10 appearance-none rounded-full bg-muted pr-9 pl-4 text-[13.5px] font-semibold outline-none"
                >
                  <option value="recommended">Recommended</option>
                  <option value="price">Price (low to high)</option>
                  <option value="stars">Star rating</option>
                  <option value="distance">Distance</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-secondary-foreground" />
              </span>
            </div>
          </div>

          {shown.length ? (
            <div className="mt-4 space-y-3">
              <p className="px-2 text-[13px] text-muted-foreground">
                {shown.length} hotel{shown.length > 1 ? "s" : ""} for {nights} night{nights > 1 ? "s" : ""}
              </p>
              {shown.map((h) => (
                <HotelCard key={h.id} hotel={h} nights={nights} rooms={search.rooms} />
              ))}
            </div>
          ) : (
            <Card className="mt-4 flex flex-col items-center p-10 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-muted">
                <SearchX className="size-6 text-secondary-foreground" />
              </span>
              {cityHotels.length ? (
                <>
                  <h3 className="mt-4 font-display text-[22px] text-ink">No hotels match these filters</h3>
                  <p className="mt-1.5 max-w-[380px] text-[14px] text-secondary-foreground">
                    Try widening the price range, adding star ratings or turning off a policy filter.
                  </p>
                  <Button variant="outline" className="mt-5" onClick={clearFilters}>
                    Clear all filters
                  </Button>
                </>
              ) : (
                <>
                  <h3 className="mt-4 font-display text-[22px] text-ink">
                    No company hotels in {shortCity(stop.city)} yet
                  </h3>
                  <p className="mt-1.5 max-w-[400px] text-[14px] text-secondary-foreground">
                    Your travel desk hasn't added negotiated properties here. Try another city, or contact the
                    travel desk to request a booking.
                  </p>
                  <Link to="/hotels" search={search} className="mt-5">
                    <Button variant="outline">Change destination</Button>
                  </Link>
                </>
              )}
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
