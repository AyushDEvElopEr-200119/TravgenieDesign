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

export function BenefitTiles({ items }: { items: Benefit[] }) {
  return (
    <div className="grid gap-px overflow-hidden rounded-[24px] border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
      {items.map((b, i) => {
        const Icon = icons[b.icon];
        return (
          <div
            key={b.title}
            className="group flex items-start gap-4 bg-card p-6 transition-colors hover:bg-surface"
          >
            <div className="flex-1">
              <p className="font-display text-[15px] text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </p>
              <p className="mt-6 text-[15px] font-bold tracking-[-0.01em] text-ink">{b.title}</p>
              <p className="mt-0.5 text-[13px] text-secondary-foreground">{b.sub}</p>
            </div>
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-muted text-ink transition-colors group-hover:bg-lime-400">
              <Icon className="size-5" />
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** Split hero + overlapping search panel used by the flight and hotel search screens. */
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
      <section className="relative overflow-hidden rounded-[32px] bg-ink text-white">
        <div className="grid lg:grid-cols-[1.05fr_1fr]">
          <div className="relative z-10 flex flex-col justify-between gap-10 p-8 pb-28 sm:p-12 sm:pb-32">
            <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
            <p className="eyebrow relative inline-flex items-center gap-2 text-white/60">
              <span className="size-1.5 rounded-full bg-lime-400" />
              {kicker}
            </p>
            <div className="relative">
              <h1 className="font-display text-[64px] leading-[0.88] tracking-[-0.03em] sm:text-[96px]">
                {headline.split(" ").slice(0, -1).join(" ")}{" "}
                <em className="text-lime-400">{headline.split(" ").slice(-1)}</em>
              </h1>
              <p className="mt-5 max-w-[420px] text-[17px] text-white/70">{tagline}</p>
            </div>
          </div>
          <div className="relative hidden min-h-[380px] lg:block">
            <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/30 to-transparent" />
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-20 max-w-[calc(100%-24px)] rounded-[28px] border border-border bg-card p-5 shadow-float sm:max-w-[calc(100%-64px)] sm:p-7">
        {children}
      </div>

      <div className="mt-8">
        <BenefitTiles items={benefits} />
      </div>
    </AppShell>
  );
}
