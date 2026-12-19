import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  BedDouble,
  Briefcase,
  Car,
  CheckCircle2,
  ConciergeBell,
  Image as ImageIcon,
  Info,
  MapPin,
  Maximize,
  Plane,
  Users,
  Wifi,
} from "lucide-react";
import roomCityView from "@/assets/room-city-view.jpg";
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
  Stars,
} from "@/components/ui/primitives";
import { hotels } from "@/data/travel";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/hotels/book")({
  head: () => ({
    meta: [
      { title: "Hotel Booking — Rove Downtown Dubai | TravGenie" },
      {
        name: "description",
        content:
          "Confirm your Rove Downtown Dubai stay for 12–15 Nov 2026: room, traveller details, payment method and USD 282.90 total.",
      },
      { property: "og:title", content: "Hotel Booking | TravGenie" },
      {
        property: "og:description",
        content: "Three nights in Downtown Dubai, within company travel policy.",
      },
    ],
  }),
  component: HotelBookPage,
});

const rove = hotels[0];

type BookStep = "details" | "review" | "done";

const ROOM_TOTAL = 246;
const TAXES = 36.9;
const TRANSFER_PRICE = 25;
const freeRequests = ["Early check-in", "Late check-out", "High floor", "Quiet room"];
const paymentLabels: Record<string, string> = {
  card: "Personal Card",
  corporate: "Corporate Credit Card",
  hold: "Hold Booking (Pay Later)",
};

function HotelBookPage() {
  const [payment, setPayment] = useState("corporate");
  const [saveFf, setSaveFf] = useState(false);
  const [step, setStep] = useState<BookStep>("details");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [review, setReview] = useState({
    requests: [] as string[],
    transfer: false,
    purpose: "Client meeting",
    costCentre: "MGT-1024",
    agreed: false,
  });
  const [reviewError, setReviewError] = useState("");

  const total = ROOM_TOTAL + TAXES + (review.transfer ? TRANSFER_PRICE : 0);
  const hold = payment === "hold";

  const goTo = (next: BookStep) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.first.trim()) next["first"] = "First name is required";
    if (!form.last.trim()) next["last"] = "Last name is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next["email"] = "Enter a valid email address";
    if (form.mobile.replace(/\D/g, "").length < 7) next["mobile"] = "Enter a valid mobile number";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onContinue = () => {
    if (step === "details") {
      if (validate()) goTo("review");
    } else if (step === "review") {
      if (!review.agreed) {
        setReviewError("Please confirm the booking follows your travel policy.");
        return;
      }
      setReviewError("");
      goTo("done");
    }
  };
  const [form, setForm] = useState({
    title: "Mr",
    first: "Richard",
    last: "Robario",
    email: "richard.robario@company.com",
    code: "+968",
    mobile: "9876 5432",
    nationality: "India",
    ffAirline: "Oman Air - WY",
    ffNumber: "1234567890",
  });

  return (
    <AppShell active="hotels" service="hotel" user={{ initials: "RR", name: "Richard" }}>
      <PageHeader eyebrow="Hotel Booking" title={<>Rove Downtown <em className="text-brand">Dubai</em></>} />
      <div className="pb-6">
        <Stepper
          current={{ details: 3, review: 4, done: 5 }[step]}
          steps={[
            "Hotel Details",
            "Room & Add-ons",
            "Traveller Details",
            "Review & Pay",
          ]}
        />
      </div>

      {step === "done" ? (
        <BookingConfirmed
          tripsView="hotel"
          pending={hold}
          title={hold ? "Your room is on hold" : "Your hotel is booked"}
          message={
            hold
              ? "We're holding this room until 10 Nov 2026. Pay from My Trips before then to keep it."
              : "The hotel voucher has been emailed to you and added to My Trips."
          }
          rows={[
            ["Booking reference", "TG-HRV7741"],
            ["Guest", `${form.title} ${form.first} ${form.last}`],
            ["Stay", "Rove Downtown · 12–15 Nov (3 nights)"],
            ["Payment", paymentLabels[payment] ?? ""],
            [hold ? "Amount due" : "Total", `USD ${total.toFixed(2)}`],
          ]}
          secondary={{ to: "/flights", label: "Book a flight", icon: <Plane className="size-4" /> }}
        />
      ) : (
        <div className="flex flex-col gap-6 xl:flex-row">
          <div className="min-w-0 flex-1 space-y-5">
            {step === "review" ? (
              <ReviewStep
                guest={form}
                value={review}
                onChange={(v) => {
                  setReview(v);
                  if (v.agreed) setReviewError("");
                }}
                error={reviewError}
                onEdit={() => goTo("details")}
              />
            ) : (
            <>
            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="font-display text-[24px] leading-none tracking-[-0.01em]">Selected Hotel &amp; Room</h2>
                <button className="rounded-full border border-border px-4 py-2 text-[13px] font-semibold text-ink transition-colors hover:border-brand">
                  Change Hotel
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-5 rounded-2xl bg-surface p-3">
                <img
                  src={rove.image}
                  alt={rove.name}
                  loading="lazy"
                  className="h-[110px] w-[170px] shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-[200px] flex-1">
                  <p className="text-[18px] font-extrabold tracking-[-0.02em]">{rove.name}</p>
                  <Stars count={rove.stars} />
                  <p className="mt-1 flex items-center gap-1.5 text-[14px] text-secondary-foreground">
                    <MapPin className="size-4" /> Downtown Dubai, Dubai
                  </p>
                </div>
                {[
                  ["Check-in", "Tue, 12 Nov 2026", "from 3:00 PM"],
                  ["Check-out", "Fri, 15 Nov 2026", "till 12:00 PM"],
                  ["Nights", "3 Nights", ""],
                ].map(([label, value, sub]) => (
                  <div key={label} className="min-w-[130px]">
                    <p className="eyebrow text-[10px] text-muted-foreground">{label}</p>
                    <p className="mt-1 text-[15px] font-bold">{value}</p>
                    {sub ? (
                      <p className="text-[12px] text-secondary-foreground">{sub}</p>
                    ) : null}
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-5 rounded-2xl border border-border p-3">
                <img
                  src={roomCityView}
                  alt="Rove Room with city view"
                  loading="lazy"
                  className="h-20 w-[100px] shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-[220px] flex-1">
                  <p className="text-[16px] font-extrabold tracking-[-0.02em]">Rove Room - City View</p>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-[13px] text-secondary-foreground">
                    <span className="flex items-center gap-1.5">
                      <BedDouble className="size-4" /> 1 King Bed
                    </span>
                    <span className="flex items-center gap-1.5">
                      <ImageIcon className="size-4" /> City View
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Maximize className="size-4" /> 25 m²
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="size-4" /> Max 2 Adults
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
                    <span className="rounded-full bg-success-bg px-2.5 py-1 font-semibold text-success-text">
                      Free Cancellation till 10 Nov 2026
                    </span>
                    <span className="rounded-full bg-success-bg px-2.5 py-1 font-semibold text-success-text">
                      Breakfast Included
                    </span>
                    <span className="flex items-center gap-1.5 text-secondary-foreground">
                      <Wifi className="size-4" /> Wi-Fi Included
                    </span>
                  </div>
                </div>
                <Button variant="outline">Change Room</Button>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="mb-4 font-display text-[24px] leading-none tracking-[-0.01em]">Traveller Details</h2>
              <div className="rounded-2xl bg-surface p-5">
                <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-brand px-3 py-1 text-[12.5px] font-bold text-white"><span className="size-1.5 rounded-full bg-lime-400" />Traveller 1 (Primary Traveller)</p>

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
                  <Field label="First Name" error={errors["first"] ?? ""}>
                    <FormInput
                      value={form.first}
                      invalid={!!errors["first"]}
                      onChange={(e) => setForm({ ...form, first: e.target.value })}
                    />
                  </Field>
                  <Field label="Last Name" error={errors["last"] ?? ""}>
                    <FormInput
                      value={form.last}
                      invalid={!!errors["last"]}
                      onChange={(e) => setForm({ ...form, last: e.target.value })}
                    />
                  </Field>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Field label="Email ID" error={errors["email"] ?? ""}>
                    <FormInput
                      value={form.email}
                      invalid={!!errors["email"]}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </Field>
                  <Field label="Mobile" error={errors["mobile"] ?? ""}>
                    <div className="flex">
                      <Select
                        className="w-[100px] rounded-r-none"
                        value={form.code}
                        onChange={(e) => setForm({ ...form, code: e.target.value })}
                      >
                        {["+968", "+971", "+91", "+44"].map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </Select>
                      <FormInput
                        className="rounded-l-none border-l-0"
                        invalid={!!errors["mobile"]}
                        value={form.mobile}
                        onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                      />
                    </div>
                  </Field>
                  <Field label="Nationality">
                    <Select
                      value={form.nationality}
                      onChange={(e) =>
                        setForm({ ...form, nationality: e.target.value })
                      }
                    >
                      {["India", "Oman", "United Arab Emirates"].map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </Select>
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
                        {["Oman Air - WY", "Emirates - EK"].map((a) => (
                          <option key={a}>{a}</option>
                        ))}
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
            )}
          </div>

          <div className="w-full shrink-0 space-y-5 xl:sticky xl:top-24 xl:h-fit xl:w-[380px]">
            <Card className="border-brand bg-brand p-6 text-white">
              <h2 className="font-display text-[24px] leading-none tracking-[-0.01em]">Booking Summary</h2>
              <div className="mt-4 flex gap-3">
                <img
                  src={rove.image}
                  alt=""
                  loading="lazy"
                  className="h-[70px] w-[100px] shrink-0 rounded-xl object-cover"
                />
                <div>
                  <p className="text-[15px] font-bold">{rove.name}</p>
                  <Stars count={rove.stars} />
                  <p className="mt-1 flex items-center gap-1.5 text-[13px] text-white/55">
                    <MapPin className="size-3.5" /> Downtown Dubai, Dubai
                  </p>
                </div>
              </div>

              <dl className="mt-4 space-y-2.5 text-[14px]">
                {[
                  ["Room Type", "Rove Room - City View"],
                  ["Check-in", "Tue, 12 Nov 2026"],
                  ["Check-out", "Fri, 15 Nov 2026"],
                  ["Nights", "3 Nights"],
                  ["Adults", "1 Adult"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-white/55">{k}</dt>
                    <dd className="text-right font-medium">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-5 h-0 border-t border-dashed border-white/20" />

              <div className="mt-4 space-y-2.5 text-[15px]">
                <div className="flex justify-between">
                  <span>
                    Room Charges
                    <span className="block text-[12px] text-white/45">
                      USD 82 x 3 nights
                    </span>
                  </span>
                  <span>USD 246.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Taxes &amp; Fees</span>
                  <span>USD 36.90</span>
                </div>
                {review.transfer ? (
                  <div className="flex justify-between">
                    <span className="text-white/60">Airport transfer</span>
                    <span>USD {TRANSFER_PRICE.toFixed(2)}</span>
                  </div>
                ) : null}
                <div className="h-0 border-t border-dashed border-white/20" />
                <div className="flex items-baseline justify-between text-[24px] font-extrabold tracking-[-0.02em]">
                  <span className="text-[14px] font-semibold text-white/70">Total Amount</span>
                  <span className="text-lime-400">USD {total.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-white/[0.07] p-3.5">
                <CheckCircle2 className="size-5 shrink-0 text-lime-400" />
                <p className="text-[13.5px] text-white/80">
                  This booking is within your company travel policy.
                </p>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="font-display text-[24px] leading-none tracking-[-0.01em]">Payment Method</h2>
              <div role="radiogroup" aria-label="Payment method" className="mt-4 space-y-1.5">
                {[
                  ["card", "Personal Card"],
                  ["corporate", "Corporate Credit Card"],
                  ["hold", "Hold Booking (Pay Later)"],
                ].map(([key, label]) => (
                  <Radio
                    key={key}
                    checked={payment === key}
                    onChange={() => setPayment(key)}
                    label={
                      key === "hold" ? (
                        <span className="flex items-center gap-1.5">
                          {label} <Info className="size-3.5 text-muted-foreground" />
                        </span>
                      ) : (
                        label
                      )
                    }
                  />
                ))}
              </div>
            </Card>

            <Button size="lg" className="w-full" onClick={onContinue} icon={<ArrowRight className="size-5" />}>
              {step === "details"
                ? "Proceed to Review & Pay"
                : hold
                  ? "Hold Booking"
                  : `Confirm & Pay · USD ${total.toFixed(2)}`}
            </Button>
            {step === "review" ? <BackLink onClick={() => goTo("details")} /> : null}
          </div>
        </div>
      )}
    </AppShell>
  );
}

/* ------------------------------------------------------------- Review step */

type ReviewState = {
  requests: string[];
  transfer: boolean;
  purpose: string;
  costCentre: string;
  agreed: boolean;
};

function ReviewStep({
  guest,
  value,
  onChange,
  error,
  onEdit,
}: {
  guest: { title: string; first: string; last: string; email: string; code: string; mobile: string };
  value: ReviewState;
  onChange: (v: ReviewState) => void;
  error: string;
  onEdit: () => void;
}) {
  const set = <K extends keyof ReviewState>(k: K, v: ReviewState[K]) => onChange({ ...value, [k]: v });
  const toggleRequest = (r: string) =>
    set("requests", value.requests.includes(r) ? value.requests.filter((x) => x !== r) : [...value.requests, r]);

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-[16px] font-bold text-ink">Your stay</h3>
            <EditLink onClick={onEdit} />
          </div>
          <dl className="divide-y divide-divider">
            <SummaryRow k="Hotel" v="Rove Downtown" />
            <SummaryRow k="Room" v="Rove Room - City View" />
            <SummaryRow k="Dates" v="12–15 Nov 2026 · 3 nights" />
            <SummaryRow k="Includes" v="Breakfast, Wi-Fi" />
          </dl>
        </Card>
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-[16px] font-bold text-ink">Guest</h3>
            <EditLink onClick={onEdit} />
          </div>
          <dl className="divide-y divide-divider">
            <SummaryRow k="Name" v={`${guest.title} ${guest.first} ${guest.last}`} />
            <SummaryRow k="Email" v={guest.email} />
            <SummaryRow k="Mobile" v={`${guest.code} ${guest.mobile}`} />
          </dl>
        </Card>
      </div>

      <Card className="p-5">
        <StepTitle icon={<ConciergeBell className="size-6 text-ink" />}>Stay Requests</StepTitle>
        <p className="-mt-2 mb-4 text-[13.5px] text-secondary-foreground">
          Requests are passed to the hotel and depend on availability.
        </p>
        <div className="flex flex-wrap gap-2">
          {freeRequests.map((r) => {
            const on = value.requests.includes(r);
            return (
              <button
                key={r}
                onClick={() => toggleRequest(r)}
                aria-pressed={on}
                className={cn(
                  "h-9 rounded-full border px-3.5 text-[13px] font-semibold transition-colors",
                  on
                    ? "border-brand bg-brand-50 text-brand"
                    : "border-border bg-card text-secondary-foreground hover:border-brand",
                )}
              >
                {r}
              </button>
            );
          })}
        </div>
        <div className="mt-4 rounded-xl border border-border p-4">
          <Checkbox
            checked={value.transfer}
            onChange={(v) => set("transfer", v)}
            label={
              <>
                <Car className="mr-1 inline size-4" /> Airport transfer from DXB{" "}
                <span className="text-muted-foreground">· USD {TRANSFER_PRICE}</span>
              </>
            }
          />
        </div>
      </Card>

      <Card className="p-5">
        <StepTitle icon={<Briefcase className="size-6 text-ink" />}>Trip Details</StepTitle>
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
        <div className="mt-5 rounded-xl bg-surface p-4">
          <Checkbox
            checked={value.agreed}
            onChange={(v) => set("agreed", v)}
            label="I confirm this stay is for business and follows the company travel policy."
          />
          {error ? <p className="mt-2 text-xs font-medium text-destructive">{error}</p> : null}
        </div>
      </Card>
    </>
  );
}
