import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Building2, CircleAlert, CircleCheck, Info, Plane, ShieldCheck, X } from "lucide-react";
import { PillTabs } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

type PolicyKind = "flight" | "hotel";

const policy: Record<
  PolicyKind,
  {
    title: string;
    summary: string;
    limits: { label: string; value: string }[];
    rules: string[];
    approval: string[];
  }
> = {
  flight: {
    title: "Flight policy",
    summary: "Book contracted partner airlines at the Lowest Logical Fare. Economy is the default cabin.",
    limits: [
      { label: "Domestic", value: "USD 250" },
      { label: "Regional", value: "USD 500" },
      { label: "International", value: "USD 1,200" },
    ],
    rules: [
      "Choose Emirates, Oman Air or Qatar Airways first when they fly the route.",
      "Take a cheaper flight within ±2 hours of your preferred time.",
      "Direct flights are fine if within 15% of the cheapest 1-stop fare.",
      "Economy under 6 hours; Business over 8 hours with VP approval.",
    ],
    approval: [
      "Fares above the sector cap",
      "Bookings made less than 7 days before departure",
      "Business Class on flights under 6 hours",
    ],
  },
  hotel: {
    title: "Hotel policy",
    summary: "Stay at company-preferred 3★ or 4★ properties close to where you work, with breakfast and Wi-Fi included.",
    limits: [
      { label: "Tier 1 cities", value: "USD 280" },
      { label: "Tier 2 cities", value: "USD 160" },
      { label: "Room type", value: "Standard / Deluxe" },
    ],
    rules: [
      "Pick from preferred partners such as Rove, Taj, Hilton and Hyatt.",
      "The hotel must be within 15 km of the office or venue.",
      "Breakfast and high-speed Wi-Fi must be part of the room rate.",
      "Incidentals are reimbursed up to your daily per-diem with receipts.",
    ],
    approval: [
      "Nightly rates more than 10% above the city cap",
      "5-star properties without prior VP sign-off",
      "Nights outside your business event dates",
    ],
  },
};

export function TravelPolicyButton({ kind }: { kind: PolicyKind }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="flex items-center gap-2 rounded-full border border-border px-3.5 py-2 text-[13px] font-semibold text-secondary-foreground transition-colors hover:border-brand hover:text-ink"
      >
        Travel Policy <Info className="size-4" />
      </button>
      {open ? <TravelPolicyDialog initial={kind} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function TravelPolicyDialog({ initial, onClose }: { initial: PolicyKind; onClose: () => void }) {
  const [kind, setKind] = useState<PolicyKind>(initial);
  const p = policy[kind];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-[100] flex justify-end bg-ink/50 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="flex h-full w-full max-w-[440px] flex-col bg-card shadow-float animate-in slide-in-from-right-8 duration-200">
        <div className="flex items-start justify-between gap-4 border-b border-border p-6">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand">
              <ShieldCheck className="size-5" />
            </span>
            <div>
              <h2 id="policy-title" className="font-display text-[22px] leading-tight text-ink">
                Travel policy
              </h2>
              <p className="text-[12.5px] text-muted-foreground">DCB Bank · Effective 2026</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex size-9 items-center justify-center rounded-full bg-surface text-secondary-foreground transition-colors hover:bg-muted hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <PillTabs
            style="outline"
            value={kind}
            onChange={setKind}
            options={[
              { value: "flight", label: "Flights" },
              { value: "hotel", label: "Hotels" },
            ]}
          />

          <div>
            <h3 className="flex items-center gap-2 text-[15px] font-semibold text-ink">
              {kind === "flight" ? <Plane className="size-4" /> : <Building2 className="size-4" />}
              {p.title}
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-secondary-foreground">{p.summary}</p>
          </div>

          <div>
            <p className="eyebrow text-[10.5px] text-muted-foreground">
              {kind === "flight" ? "Fare caps per sector" : "Nightly rate caps"}
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {p.limits.map((l) => (
                <div key={l.label} className="rounded-xl border border-border bg-surface p-3">
                  <p className="text-[11.5px] text-muted-foreground">{l.label}</p>
                  <p className="mt-1 text-[14.5px] leading-tight font-bold text-ink">{l.value}</p>
                </div>
              ))}
            </div>
          </div>

          <PolicyList title="Booking rules" items={p.rules} tone="ok" />
          <PolicyList title="Needs manager approval" items={p.approval} tone="warn" />
        </div>

        <div className="border-t border-border p-5">
          <Link
            to="/policies"
            onClick={onClose}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand text-[14px] font-semibold text-white transition-colors hover:bg-brand-2"
          >
            View full travel policy <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function PolicyList({ title, items, tone }: { title: string; items: string[]; tone: "ok" | "warn" }) {
  const Icon = tone === "ok" ? CircleCheck : CircleAlert;
  return (
    <div>
      <p className="eyebrow text-[10.5px] text-muted-foreground">{title}</p>
      <ul className="mt-2 space-y-2.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-[13.5px] leading-snug text-ink">
            <Icon className={cn("mt-0.5 size-4 shrink-0", tone === "ok" ? "text-success" : "text-warning")} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
