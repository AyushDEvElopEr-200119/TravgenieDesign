import { useState, type ReactNode } from "react";
import type { DateRange } from "react-day-picker";
import { MapPin, Minus, Plus, Search, X } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/*
 * Building blocks shared by the flight and hotel search panels: a labelled
 * cell, popovers that always stay inside the viewport, a place picker, date
 * pickers and +/- counters.
 */

/** Popover surface. Capped to the space Radix reports so it never runs off-screen; scrolls if it must. */
export const popoverCls =
  "w-auto max-h-[var(--radix-popover-content-available-height)] overflow-y-auto rounded-[14px] border border-border bg-card p-0 shadow-float";

/** Props every search popover uses: open below when possible, flip above when not, keep 12px from edges. */
export const popoverPlacement = { side: "bottom", sideOffset: 8, collisionPadding: 12 } as const;

export const cellCls =
  "flex min-w-0 flex-1 flex-col justify-center gap-1 bg-card px-5 py-4 text-left transition-colors hover:bg-surface data-[state=open]:bg-surface";

export function CellBody({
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
      <span className="flex min-w-0 items-center gap-2">
        <span
          className={cn(
            "truncate text-[18px] leading-tight font-bold tracking-[-0.02em]",
            placeholder && "font-semibold text-muted-foreground",
          )}
        >
          {value}
        </span>
        {trailing}
      </span>
      {/* Always render the sub line so every cell in a row has the same height. */}
      <span className="truncate text-[12px] text-muted-foreground">{sub || " "}</span>
    </>
  );
}

/** × button inside a trigger; a span so it can live inside the trigger <button>. */
export function ClearButton({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onClear();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onClear();
        }
      }}
      className="ml-auto shrink-0 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      <X className="size-4" />
    </span>
  );
}

/* ------------------------------------------------------------ Place picker */

export type PlaceOption = { value: string; title: string; sub: string; badge?: string };

export function PlacePicker({
  label,
  icon,
  value,
  sub,
  placeholder,
  options,
  onChange,
  invalid,
  searchLabel,
  className,
}: {
  label: string;
  icon: ReactNode;
  /** Text shown in the cell; empty shows the placeholder. */
  value: string;
  sub?: string | undefined;
  placeholder: string;
  options: PlaceOption[];
  onChange: (value: string) => void;
  invalid?: boolean | undefined;
  searchLabel: string;
  className?: string | undefined;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matches = options.filter((o) =>
    [o.title, o.sub, o.badge ?? ""].some((t) => t.toLowerCase().includes(q)),
  );

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setQuery("");
      }}
    >
      <PopoverTrigger className={cn(cellCls, invalid && "bg-danger-bg", className)} aria-label={`Choose ${label.toLowerCase()}`}>
        <CellBody
          label={label}
          icon={icon}
          value={value || placeholder}
          sub={value ? sub : undefined}
          placeholder={!value}
          trailing={value ? <ClearButton label={`Clear ${label.toLowerCase()}`} onClear={() => onChange("")} /> : null}
        />
      </PopoverTrigger>
      <PopoverContent {...popoverPlacement} align="start" className={cn(popoverCls, "flex w-[340px] flex-col overflow-hidden")}>
        <div className="flex shrink-0 items-center gap-2 border-b border-border px-4">
          <Search className="size-4 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchLabel}
            aria-label={searchLabel}
            className="h-12 w-full bg-transparent text-[14px] outline-none placeholder:text-muted-foreground"
          />
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto p-1.5 sm:max-h-[300px]" role="listbox">
          {matches.length ? (
            matches.map((o) => (
              <li key={o.value}>
                <button
                  role="option"
                  aria-selected={o.value === value}
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface aria-selected:bg-brand-50"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                    {o.badge ? (
                      <span className="text-[10.5px] font-bold tracking-wide">{o.badge}</span>
                    ) : (
                      <MapPin className="size-4" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold text-ink">{o.title}</span>
                    <span className="block truncate text-[12px] text-muted-foreground">{o.sub}</span>
                  </span>
                </button>
              </li>
            ))
          ) : (
            <li className="px-3 py-6 text-center text-[13px] text-muted-foreground">No matches</li>
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

/* ------------------------------------------------------------ Date pickers */

/* Compact calendar: two months fit in about 270px, so it opens fully even on short laptop screens. */
const calendarCls = "p-2.5 [--cell-size:1.95rem]";
const calendarClassNames = {
  month: "flex w-full flex-col gap-1.5",
  week: "mt-0.5 flex w-full",
  weekday: "text-muted-foreground flex-1 select-none text-[0.72rem] font-semibold uppercase tracking-wide",
};

/** One date. `trigger` is rendered inside the popover trigger button. */
export function DatePicker({
  value,
  onChange,
  minDate,
  trigger,
  className,
  ariaLabel,
}: {
  value: Date | undefined;
  onChange: (d: Date) => void;
  minDate: Date;
  trigger: ReactNode;
  className?: string | undefined;
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={className ?? cellCls} aria-label={ariaLabel}>
        {trigger}
      </PopoverTrigger>
      <PopoverContent {...popoverPlacement} align="start" className={popoverCls}>
        <Calendar
          className={calendarCls}
          classNames={calendarClassNames}
          mode="single"
          numberOfMonths={2}
          showOutsideDays={false}
          defaultMonth={value ?? minDate}
          selected={value}
          disabled={{ before: minDate }}
          onSelect={(d) => {
            if (d) {
              onChange(d);
              setOpen(false);
            }
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

/** A start/end range picked in one calendar (check-in/out, depart/return). */
export function DateRangePicker({
  from,
  to,
  onChange,
  minDate,
  trigger,
  className,
  ariaLabel,
  hintStart,
  hintEnd,
}: {
  from: Date | undefined;
  to: Date | undefined;
  onChange: (from: Date, to: Date) => void;
  minDate: Date;
  trigger: ReactNode;
  className?: string | undefined;
  ariaLabel: string;
  hintStart: string;
  hintEnd: string;
}) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<DateRange | undefined>();

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        setRange(o ? { from, to } : undefined);
      }}
    >
      <PopoverTrigger className={className} aria-label={ariaLabel}>
        {trigger}
      </PopoverTrigger>
      <PopoverContent {...popoverPlacement} align="start" className={popoverCls}>
        <p className="sr-only" aria-live="polite">
          {range?.from && !range?.to ? hintEnd : hintStart}
        </p>
        <Calendar
          className={calendarCls}
          classNames={calendarClassNames}
          mode="range"
          numberOfMonths={2}
          showOutsideDays={false}
          defaultMonth={range?.from ?? minDate}
          selected={range}
          disabled={{ before: minDate }}
          onSelect={(r, day) => {
            // A full range is already picked: the click starts a new one.
            const next = range?.from && range?.to ? { from: day, to: undefined } : r;
            setRange(next);
            if (next?.from && next?.to && next.to > next.from) {
              onChange(next.from, next.to);
              setOpen(false);
            }
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

/* ---------------------------------------------------------------- Counters */

export function Counter({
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
    <div className="flex items-center justify-between gap-6 py-2">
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
