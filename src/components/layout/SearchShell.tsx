import type { ReactNode } from "react";
import { ShieldCheck, Ticket, Clock4, Headset } from "lucide-react";
import { AppShell, type ServiceTab } from "@/components/layout/AppShell";

export type Benefit = { title: string; sub: string; icon: "policy" | "fare" | "flex" | "support" };

const icons = {
  policy: ShieldCheck,
  fare: Ticket,
  flex: Clock4,
  support: Headset,
};

const tones = [
  "bg-brand-50 text-brand",
  "bg-lime-50 text-lime-700",
  "bg-coral-50 text-coral",
  "bg-warning-bg text-warning",
];

export function BenefitTiles({ items }: { items: Benefit[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((b, i) => {
        const Icon = icons[b.icon];
        return (
          <div
            key={b.title}
            className="flex items-center gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-card"
          >
            <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${tones[i % tones.length]}`}>
              <Icon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-ink">{b.title}</p>
              <p className="mt-0.5 text-[13px] text-secondary-foreground">{b.sub}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Dashboard-style search screen: title row, search panel beside a photo card, benefit tiles. */
export function SearchShell({
  tab,
  user,
  image,
  kicker,
  headline,
  tagline,
  children,
  benefits,
}: {
  tab: ServiceTab;
  user: { initials: string; name: string };
  image: string;
  kicker: string;
  headline: string;
  tagline: string;
  children: ReactNode;
  benefits: Benefit[];
}) {
  return (
    <AppShell active={tab === "flight" ? "flights" : "hotels"} service={tab} user={user}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[24px] leading-tight text-ink sm:text-[26px]">{headline}</h1>
          <p className="mt-1 text-[14px] text-secondary-foreground">{tagline}</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-md bg-lime-50 px-2.5 py-1 text-[12px] font-semibold text-lime-700">
          <span className="size-1.5 rounded-full bg-lime-500" />
          {kicker} · results checked against your policy
        </span>
      </div>

      <div className="grid gap-4 2xl:grid-cols-[1fr_300px]">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6">{children}</div>
        <div className="relative hidden min-h-[220px] overflow-hidden rounded-2xl 2xl:block">
          <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
          <div className="absolute inset-x-4 bottom-4 text-white">
            <p className="text-[12px] font-medium text-white/75">Business travel</p>
            <p className="font-display text-[19px] leading-tight">Better choices. Greater control.</p>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <BenefitTiles items={benefits} />
      </div>
    </AppShell>
  );
}
