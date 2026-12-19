import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { Card } from "@/components/ui/primitives";

/** Section heading used inside booking-step cards. */
export function StepTitle({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <h2 className="mb-4 flex items-center gap-2.5 font-display text-[24px] leading-none tracking-[-0.01em]">
      {icon}
      {children}
    </h2>
  );
}

/** Label / value row for review and confirmation summaries. Wrap rows in a `<dl>`. */
export function SummaryRow({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-[14px]">
      <dt className="text-secondary-foreground">{k}</dt>
      <dd className="text-right font-semibold text-ink">{v}</dd>
    </div>
  );
}

/** "Edit" link that sends the user back to an earlier booking step. */
export function EditLink({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="text-[13px] font-semibold text-ink underline decoration-lime-500 decoration-2 underline-offset-4 hover:decoration-ink"
    >
      Edit
    </button>
  );
}

export function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="mx-auto flex items-center gap-1.5 text-[13.5px] font-semibold text-secondary-foreground hover:text-ink"
    >
      <ArrowLeft className="size-4" /> Back
    </button>
  );
}

/** Final screen of a booking flow. */
export function BookingConfirmed({
  title,
  message,
  rows,
  pending,
  secondary,
  tripsView,
}: {
  title: string;
  message: string;
  rows: [string, ReactNode][];
  /** Shows a clock instead of a tick, for bookings awaiting approval or payment. */
  pending?: boolean;
  secondary?: { to: string; label: string; icon: ReactNode };
  /** Which tab of My Trips the main button opens. */
  tripsView: "flight" | "hotel";
}) {
  return (
    <Card className="mx-auto max-w-[640px] p-8 text-center">
      <span
        className={
          pending
            ? "mx-auto flex size-16 items-center justify-center rounded-full bg-warning-bg"
            : "mx-auto flex size-16 items-center justify-center rounded-full bg-success-bg"
        }
      >
        {pending ? <Clock className="size-8 text-warning" /> : <CheckCircle2 className="size-8 text-success" />}
      </span>
      <h2 className="mt-5 font-display text-[28px] leading-tight text-ink">{title}</h2>
      <p className="mt-2 text-[14.5px] text-secondary-foreground">{message}</p>
      <dl className="mx-auto mt-6 max-w-[420px] divide-y divide-divider rounded-xl border border-border px-4 text-left">
        {rows.map(([k, v]) => (
          <SummaryRow key={k} k={k} v={v} />
        ))}
      </dl>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          to="/trips"
          search={{ ticket: undefined, view: tripsView }}
          className="flex h-11 items-center gap-2 rounded-lg bg-brand px-5 text-[14px] font-semibold text-white hover:bg-brand-2"
        >
          View in My Trips <ArrowRight className="size-4" />
        </Link>
        {secondary ? (
          <Link
            to={secondary.to}
            className="flex h-11 items-center gap-2 rounded-lg border border-border px-5 text-[14px] font-semibold text-ink hover:border-brand"
          >
            {secondary.icon} {secondary.label}
          </Link>
        ) : null}
      </div>
    </Card>
  );
}
