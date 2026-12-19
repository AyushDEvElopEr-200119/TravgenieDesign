import { createFileRoute } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  Armchair,
  ArrowRight,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  ExternalLink,
  Luggage,
  Plane,
  Utensils,
} from "lucide-react";
import { AirlineLogo } from "@/components/brand/AirlineLogo";
import { BackLink, BookingConfirmed, EditLink, StepTitle, SummaryRow } from "@/components/booking/BookingFlow";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { Stepper } from "@/components/layout/Stepper";
import {
  Button,
  Card,
  Checkbox,
  Field,
  FormInput,
  Radio,
  Select,
} from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/flights/book")({
  head: () => ({
    meta: [
      { title: "Flight Booking — Traveller Details | TravGenie" },
      {
        name: "description",
        content:
          "Review your Oman Air Muscat–Dubai itinerary, enter traveller details and confirm the in-policy fare of USD 254.40.",
      },
      { property: "og:title", content: "Flight Booking | TravGenie" },
      {
        property: "og:description",
        content: "Confirm flight details and traveller information in four steps.",
      },
    ],
  }),
  component: FlightBookPage,
});

function LegRow({
  label,
  date,
  depart,
  departCode,
  arrive,
  arriveCode,
}: {
  label: string;
  date: string;
  depart: string;
  departCode: string;
  arrive: string;
  arriveCode: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      <div className="flex items-center gap-2.5 bg-surface px-5 py-3">
        <Plane className="size-4" />
        <span className="eyebrow text-[11px]">{label}</span>
        <span className="text-muted-foreground">·</span>
        <span className="text-[15px] text-secondary-foreground">{date}</span>
      </div>
      <div className="flex flex-wrap items-center gap-6 border-t border-divider px-5 py-4">
        <AirlineLogo name="Oman Air" size={44} />
        <div className="w-[90px]">
          <p className="text-[15px] font-bold">Oman Air</p>
          <p className="text-[13px] text-muted-foreground">WY</p>
        </div>
        <div>
          <p className="text-[26px] leading-tight font-extrabold tracking-[-0.03em]">{depart}</p>
          <p className="text-[13px] text-secondary-foreground">{departCode}</p>
        </div>
        <div className="flex min-w-[110px] flex-col items-center">
          <span className="text-[13px] text-muted-foreground">1h 30m</span>
          <span className="my-1 flex w-full items-center gap-1">
            <span className="h-0 flex-1 border-t-2 border-dashed border-ink/20" />
            <Plane className="size-3 rotate-90 text-muted-foreground" />
            <span className="h-0 flex-1 border-t-2 border-dashed border-ink/20" />
          </span>
          <span className="rounded-full bg-success-bg px-2 py-0.5 text-[11px] font-bold text-success-text">Direct</span>
        </div>
        <div>
          <p className="text-[26px] leading-tight font-extrabold tracking-[-0.03em]">{arrive}</p>
          <p className="text-[13px] text-secondary-foreground">{arriveCode}</p>
        </div>
        <span className="hidden h-12 w-px bg-divider sm:block" />
        <button className="flex items-center gap-1.5 text-[13.5px] font-semibold text-ink underline decoration-lime-500 decoration-2 underline-offset-4 hover:decoration-ink">
          Fare Rules <ChevronDown className="size-4" />
        </button>
        <span className="hidden h-12 w-px bg-divider sm:block" />
        <div className="text-[14px]">
          <p>Economy (Y)</p>
          <p className="text-secondary-foreground">25 kg | 7 kg</p>
        </div>
      </div>
    </div>
  );
}

function FlightBookPage() {
  const [form, setForm] = useState({
    title: "Mr",
    first: "Richard",
    last: "Robario",
    dob: "12 Mar 1980",
    nationality: "India",
    passport: "A1234567",
    ffAirline: "Oman Air - WY",
    ffNumber: "1234567890",
  });
  const [saveFf, setSaveFf] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState<BookStep>("traveller");
  const [addons, setAddons] = useState<AddOns>(defaultAddOns);
  const [review, setReview] = useState({
    purpose: "Client meeting",
    costCentre: "MGT-1024",
    payment: "company",
    agreed: false,
  });
  const [reviewError, setReviewError] = useState("");

  const extras = addOnLines(addons);
  const extrasTotal = extras.reduce((sum, l) => sum + l.price, 0);
  const total = BASE_FARE + TAXES + extrasTotal;

  const goTo = (next: BookStep) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.first.trim()) next.first = "First name is required";
    if (!form.last.trim()) next.last = "Last name is required";
    if (!/^[A-Z][0-9]{7}$/.test(form.passport))
      next.passport = "Enter a valid passport number, e.g. A1234567";
    if (!/^\d{2} [A-Za-z]{3} \d{4}$/.test(form.dob))
      next.dob = "Use the format 12 Mar 1980";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onContinue = () => {
    if (step === "traveller") {
      if (validate()) goTo("addons");
    } else if (step === "addons") {
      goTo("review");
    } else if (step === "review") {
      if (!review.agreed) {
        setReviewError("Please confirm the booking follows your travel policy.");
        return;
      }
      setReviewError("");
      goTo("done");
    }
  };

  const stepNumber = { traveller: 2, addons: 3, review: 4, done: 5 }[step];
  const cta = {
    traveller: "Continue to Add-ons",
    addons: "Continue to Review",
    review: `Confirm & Book · USD ${total.toFixed(2)}`,
    done: "",
  }[step];
  const back: Partial<Record<BookStep, BookStep>> = { addons: "traveller", review: "addons" };
  const needsApproval = extrasTotal > ADDON_APPROVAL_LIMIT;

  return (
    <AppShell active="flights" service="flight" user={{ initials: "RR", name: "Richard" }}>
      <PageHeader eyebrow="Flight Booking" title={<>Muscat <em className="text-brand">to</em> Dubai</>} />
      <div className="pb-6">
        <Stepper
          current={stepNumber}
          steps={[
            "Flight Details",
            "Traveller Details",
            "Additional Services",
            "Review & Pay",
          ]}
        />
      </div>

      {step === "done" ? (
        <BookingConfirmed
          tripsView="flight"
          pending={needsApproval}
          title={needsApproval ? "Booking sent for approval" : "Your flight is booked"}
          message={
            needsApproval
              ? "Your manager will review the add-ons. We'll issue the ticket as soon as it's approved."
              : "The e-ticket has been emailed to you and added to My Trips."
          }
          rows={[
            ["Booking reference", "TG-WY48213"],
            ["Traveller", `${form.title} ${form.first} ${form.last}`],
            ["Route", "Muscat ⇄ Dubai · 12–15 Nov"],
            ["Total", `USD ${total.toFixed(2)}`],
          ]}
          secondary={{ to: "/hotels", label: "Book a hotel in Dubai", icon: <Building2 className="size-4" /> }}
        />
      ) : (
        <div className="flex flex-col gap-6 xl:flex-row">
          <div className="min-w-0 flex-1 space-y-5">
            {step === "addons" ? <AddOnsStep value={addons} onChange={setAddons} /> : null}
            {step === "review" ? (
              <ReviewStep
                traveller={form}
                extras={extras}
                value={review}
                onChange={(v) => {
                  setReview(v);
                  if (v.agreed) setReviewError("");
                }}
                error={reviewError}
                onEdit={goTo}
              />
            ) : null}
            {step === "traveller" ? (
            <>
            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2.5 font-display text-[24px] leading-none tracking-[-0.01em]">
                  <CheckCircle2 className="size-6 text-ink" />
                  Flight Details
                </h2>
                <button className="rounded-full border border-border px-4 py-2 text-[13px] font-semibold text-ink transition-colors hover:border-brand">
                  Change Flight
                </button>
              </div>
              <div className="space-y-4">
                <LegRow
                  label="Departure"
                  date="Tue, 12 Nov 2026"
                  depart="10:00"
                  departCode="MCT"
                  arrive="11:30"
                  arriveCode="DXB"
                />
                <LegRow
                  label="Return"
                  date="Fri, 15 Nov 2026"
                  depart="18:40"
                  departCode="DXB"
                  arrive="20:10"
                  arriveCode="MCT"
                />
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="mb-4 flex items-center gap-2.5 font-display text-[24px] leading-none tracking-[-0.01em]">
                <CheckCircle2 className="size-6 text-ink" />
                Traveller Details
              </h2>
              <div className="rounded-2xl bg-surface p-5">
                <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-brand px-3 py-1 text-[12.5px] font-bold text-white"><span className="size-1.5 rounded-full bg-lime-400" />Traveller 1 (Adult)</p>

                <div className="grid gap-4 sm:grid-cols-[110px_1fr_1fr]">
                  <Field label="Title">
                    <Select
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                    >
                      {["Mr", "Ms", "Mrs", "Dr"].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="First Name" error={errors.first}>
                    <FormInput
                      value={form.first}
                      invalid={!!errors.first}
                      onChange={(e) => setForm({ ...form, first: e.target.value })}
                    />
                  </Field>
                  <Field label="Last Name" error={errors.last}>
                    <FormInput
                      value={form.last}
                      invalid={!!errors.last}
                      onChange={(e) => setForm({ ...form, last: e.target.value })}
                    />
                  </Field>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Field label="Date of Birth" error={errors.dob}>
                    <div className="relative">
                      <FormInput
                        value={form.dob}
                        invalid={!!errors.dob}
                        onChange={(e) => setForm({ ...form, dob: e.target.value })}
                        className="pr-10"
                      />
                      <CalendarDays className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-secondary-foreground" />
                    </div>
                  </Field>
                  <Field label="Nationality">
                    <Select
                      value={form.nationality}
                      onChange={(e) =>
                        setForm({ ...form, nationality: e.target.value })
                      }
                    >
                      {["India", "Oman", "United Arab Emirates", "United Kingdom"].map(
                        (c) => (
                          <option key={c}>{c}</option>
                        ),
                      )}
                    </Select>
                  </Field>
                  <Field label="Passport Number" error={errors.passport}>
                    <FormInput
                      value={form.passport}
                      invalid={!!errors.passport}
                      onChange={(e) => setForm({ ...form, passport: e.target.value })}
                    />
                  </Field>
                  <Field label="Frequent Flyer (Optional)">
                    <div className="flex">
                      <Select
                        className="rounded-r-none"
                        value={form.ffAirline}
                        onChange={(e) =>
                          setForm({ ...form, ffAirline: e.target.value })
                        }
                      >
                        {["Oman Air - WY", "Emirates - EK", "Qatar Airways - QR"].map(
                          (a) => (
                            <option key={a}>{a}</option>
                          ),
                        )}
                      </Select>
                      <FormInput
                        className="rounded-l-none border-l-0"
                        value={form.ffNumber}
                        onChange={(e) =>
                          setForm({ ...form, ffNumber: e.target.value })
                        }
                      />
                    </div>
                  </Field>
                </div>

                <Checkbox
                  className="mt-5"
                  checked={saveFf}
                  onChange={setSaveFf}
                  label="Add frequent flyer for next time"
                />
              </div>
            </Card>
            </>
            ) : null}
          </div>

          <div className="w-full shrink-0 space-y-5 xl:sticky xl:top-24 xl:h-fit xl:w-[380px]">
            <Card className="border-brand bg-brand p-6 text-white">
              <h2 className="font-display text-[24px] leading-none tracking-[-0.01em]">Fare Summary</h2>
              <p className="mt-1 text-[13px] text-white/55">
                1 Traveller (Economy)
              </p>
              <dl className="mt-4 space-y-2.5 text-[15px]">
                <div className="flex justify-between">
                  <dt className="text-white/60">Base Fare</dt>
                  <dd>USD 196.00</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-white/60">Taxes &amp; Fees</dt>
                  <dd>USD 58.40</dd>
                </div>
                {extras.map((l) => (
                  <div key={l.label} className="flex justify-between">
                    <dt className="text-white/60">{l.label}</dt>
                    <dd>USD {l.price.toFixed(2)}</dd>
                  </div>
                ))}
                <div className="h-0 border-t border-dashed border-white/20" />
                <div className="flex items-baseline justify-between text-[24px] font-extrabold tracking-[-0.02em]">
                  <dt className="text-[14px] font-semibold text-white/70">Total Amount</dt>
                  <dd className="text-lime-400">USD {total.toFixed(2)}</dd>
                </div>
              </dl>
              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-white/[0.07] p-3.5">
                {needsApproval ? (
                  <CircleAlert className="size-5 shrink-0 text-lime-400" />
                ) : (
                  <CheckCircle2 className="size-5 shrink-0 text-lime-400" />
                )}
                <p className="text-[13.5px] text-white/80">
                  {needsApproval
                    ? `Add-ons above USD ${ADDON_APPROVAL_LIMIT} need manager approval before ticketing.`
                    : "This booking is within your company travel policy."}
                </p>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="font-display text-[24px] leading-none tracking-[-0.01em]">Fare Rules</h2>
              <ul className="mt-5 space-y-3 text-[14px] font-medium">
                {[
                  ["Cancellation", "Charges apply"],
                  ["Date Change", "Charges apply"],
                  ["Baggage", "25 kg (Check-in) + 7 kg (Cabin)"],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-start justify-between gap-4">
                    <span className="flex items-center gap-2.5">
                      <span className="flex size-7 items-center justify-center rounded-lg bg-muted"><Plane className="size-3.5" /></span>
                      {k}
                    </span>
                    <span className="text-right text-secondary-foreground">{v}</span>
                  </li>
                ))}
              </ul>
              <button className="mt-4 flex items-center gap-2 text-[13.5px] font-semibold text-ink underline decoration-lime-500 decoration-2 underline-offset-4 hover:decoration-ink">
                <ExternalLink className="size-4" /> View Full Fare Rules
              </button>
            </Card>

            <Button
              size="lg"
              className="w-full"
              onClick={onContinue}
              icon={<ArrowRight className="size-5" />}
            >
              {cta}
            </Button>
            {back[step] ? <BackLink onClick={() => goTo(back[step]!)} /> : null}
          </div>
        </div>
      )}
    </AppShell>
  );
}

/* ------------------------------------------------------------- Booking flow */

type BookStep = "traveller" | "addons" | "review" | "done";

const BASE_FARE = 196;
const TAXES = 58.4;
const ADDON_APPROVAL_LIMIT = 50;

const seatOptions = [
  { value: "any", label: "Any available seat", sub: "Assigned at check-in", price: 0 },
  { value: "window", label: "Window or aisle", sub: "Both flights", price: 8 },
  { value: "legroom", label: "Extra legroom", sub: "Both flights", price: 25 },
];
const baggageOptions = [
  { value: "0", label: "No extra baggage", price: 0 },
  { value: "5", label: "+5 kg", price: 20 },
  { value: "10", label: "+10 kg", price: 35 },
  { value: "15", label: "+15 kg", price: 50 },
];
const mealOptions = ["Standard meal", "Vegetarian", "Vegan", "Halal", "Jain", "Gluten-free"];

type AddOns = {
  seat: string;
  baggage: string;
  meal: string;
  priority: boolean;
  lounge: boolean;
};

const defaultAddOns: AddOns = { seat: "any", baggage: "0", meal: "Standard meal", priority: false, lounge: false };

function addOnLines(a: AddOns) {
  const lines: { label: string; price: number }[] = [];
  const seat = seatOptions.find((s) => s.value === a.seat)!;
  if (seat.price) lines.push({ label: `Seat · ${seat.label}`, price: seat.price });
  const bag = baggageOptions.find((b) => b.value === a.baggage)!;
  if (bag.price) lines.push({ label: `Baggage · ${bag.label}`, price: bag.price });
  if (a.priority) lines.push({ label: "Priority boarding", price: 10 });
  if (a.lounge) lines.push({ label: "Lounge access", price: 30 });
  return lines;
}

function OptionCard({
  selected,
  onClick,
  title,
  sub,
  price,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  sub?: string;
  price: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex flex-col items-start rounded-xl border p-4 text-left transition-colors",
        selected ? "border-brand bg-brand-50" : "border-border bg-card hover:border-brand",
      )}
    >
      <span className="text-[14px] font-semibold text-ink">{title}</span>
      {sub ? <span className="mt-0.5 text-[12.5px] text-muted-foreground">{sub}</span> : null}
      <span className="mt-2.5 text-[13.5px] font-bold text-ink">{price ? `+ USD ${price}` : "Included"}</span>
    </button>
  );
}

function AddOnsStep({ value, onChange }: { value: AddOns; onChange: (v: AddOns) => void }) {
  const set = <K extends keyof AddOns>(k: K, v: AddOns[K]) => onChange({ ...value, [k]: v });
  return (
    <>
      <Card className="p-5">
        <StepTitle icon={<Armchair className="size-6 text-ink" />}>Seat Preference</StepTitle>
        <div className="grid gap-3 sm:grid-cols-3">
          {seatOptions.map((s) => (
            <OptionCard
              key={s.value}
              selected={value.seat === s.value}
              onClick={() => set("seat", s.value)}
              title={s.label}
              sub={s.sub}
              price={s.price}
            />
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <StepTitle icon={<Luggage className="size-6 text-ink" />}>Extra Baggage</StepTitle>
        <p className="-mt-2 mb-4 text-[13.5px] text-secondary-foreground">
          Your fare already includes 25 kg check-in and 7 kg cabin baggage.
        </p>
        <div className="grid gap-3 sm:grid-cols-4">
          {baggageOptions.map((b) => (
            <OptionCard
              key={b.value}
              selected={value.baggage === b.value}
              onClick={() => set("baggage", b.value)}
              title={b.label}
              price={b.price}
            />
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <StepTitle icon={<Utensils className="size-6 text-ink" />}>Meal &amp; Extras</StepTitle>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Meal preference">
            <Select value={value.meal} onChange={(e) => set("meal", e.target.value)}>
              {mealOptions.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </Select>
          </Field>
          <div className="space-y-3 sm:pt-7">
            <Checkbox
              checked={value.priority}
              onChange={(v) => set("priority", v)}
              label={<>Priority boarding <span className="text-muted-foreground">· USD 10</span></>}
            />
            <Checkbox
              checked={value.lounge}
              onChange={(v) => set("lounge", v)}
              label={<>Lounge access at MCT <span className="text-muted-foreground">· USD 30</span></>}
            />
          </div>
        </div>
      </Card>
    </>
  );
}

type ReviewState = { purpose: string; costCentre: string; payment: string; agreed: boolean };

function ReviewStep({
  traveller,
  extras,
  value,
  onChange,
  error,
  onEdit,
}: {
  traveller: { title: string; first: string; last: string; passport: string; nationality: string };
  extras: { label: string; price: number }[];
  value: ReviewState;
  onChange: (v: ReviewState) => void;
  error: string;
  onEdit: (step: BookStep) => void;
}) {
  const set = <K extends keyof ReviewState>(k: K, v: ReviewState[K]) => onChange({ ...value, [k]: v });
  const editBtn = (to: BookStep) => <EditLink onClick={() => onEdit(to)} />;

  return (
    <>
      <Card className="p-5">
        <StepTitle icon={<Plane className="size-6 text-ink" />}>Trip Summary</StepTitle>
        <dl className="divide-y divide-divider">
          <SummaryRow k="Departure" v="Tue, 12 Nov · MCT 10:00 → DXB 11:30" />
          <SummaryRow k="Return" v="Fri, 15 Nov · DXB 18:40 → MCT 20:10" />
          <SummaryRow k="Airline & cabin" v="Oman Air (WY) · Economy" />
        </dl>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-[16px] font-bold text-ink">Traveller</h3>
            {editBtn("traveller")}
          </div>
          <dl className="divide-y divide-divider">
            <SummaryRow k="Name" v={`${traveller.title} ${traveller.first} ${traveller.last}`} />
            <SummaryRow k="Passport" v={traveller.passport} />
            <SummaryRow k="Nationality" v={traveller.nationality} />
          </dl>
        </Card>
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-[16px] font-bold text-ink">Add-ons</h3>
            {editBtn("addons")}
          </div>
          {extras.length ? (
            <dl className="divide-y divide-divider">
              {extras.map((l) => (
                <SummaryRow key={l.label} k={l.label} v={`USD ${l.price.toFixed(2)}`} />
              ))}
            </dl>
          ) : (
            <p className="py-2 text-[14px] text-muted-foreground">No paid add-ons selected.</p>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <StepTitle icon={<Briefcase className="size-6 text-ink" />}>Trip &amp; Payment</StepTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Purpose of travel">
            <Select value={value.purpose} onChange={(e) => set("purpose", e.target.value)}>
              {["Client meeting", "Conference", "Internal meeting", "Training", "Site visit"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </Select>
          </Field>
          <Field label="Cost centre">
            <FormInput value={value.costCentre} onChange={(e) => set("costCentre", e.target.value)} />
          </Field>
        </div>

        <p className="mt-5 mb-2 text-[13px] font-semibold text-ink">Payment method</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Radio
            checked={value.payment === "company"}
            onChange={() => set("payment", "company")}
            label="Company billing"
            sub="Invoiced to DCB Bank's travel account"
          />
          <Radio
            checked={value.payment === "card"}
            onChange={() => set("payment", "card")}
            label="Corporate card on file"
            sub="Card ending 4821"
          />
        </div>

        <div className="mt-5 rounded-xl bg-surface p-4">
          <Checkbox
            checked={value.agreed}
            onChange={(v) => set("agreed", v)}
            label="I confirm this trip is for business and follows the company travel policy."
          />
          {error ? <p className="mt-2 text-xs font-medium text-destructive">{error}</p> : null}
        </div>
      </Card>
    </>
  );
}
