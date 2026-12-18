import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  CircleCheckBig,
  Clock,
  Globe,
  Headphones,
  Info,
  KeyRound,
  Lock,
  Mail,
  Plane,
  ShieldCheck,
} from "lucide-react";
import dubaiSkyline from "@/assets/dubai-skyline.jpg";
import skyClouds from "@/assets/sky-clouds.jpg";
import { Logo } from "@/components/brand/Logo";
import { Button, TextInput } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

type Variant = "dubai" | "sky";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>) => ({
    variant: (search["variant"] === "dubai" ? "dubai" : "sky") as Variant,
  }),
  head: () => ({
    meta: [
      { title: "Sign in | TravGenie Corporate Travel" },
      {
        name: "description",
        content:
          "Sign in to TravGenie with your work email or employee number to book policy-compliant corporate flights and hotels.",
      },
      { property: "og:title", content: "Sign in | TravGenie Corporate Travel" },
      {
        property: "og:description",
        content:
          "Smarter business travel: corporate fares, policy checks and approvals in one place.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { variant } = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"email" | "employee">("email");
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [remember, setRemember] = useState(true);
  const [resendIn, setResendIn] = useState(0);
  const [verifying, setVerifying] = useState(false);
  const [ssoNote, setSsoNote] = useState<string | null>(null);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = window.setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendIn]);

  const sendOtp = () => {
    const ok =
      mode === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) : /^[A-Za-z0-9]{4,}$/.test(value);
    if (!ok) {
      setError(mode === "email" ? "Enter a valid email ID" : "Enter a valid employee number");
      return;
    }
    setError(null);
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      setOtpSent(true);
      setResendIn(30);
    }, 900);
  };

  const code = otp.join("");
  const verify = () => {
    if (code.length < 6) {
      setError("Enter all 6 digits of the code");
      return;
    }
    setError(null);
    setVerifying(true);
    window.setTimeout(() => navigate({ to: "/dashboard", search: { variant: "A" } }), 700);
  };

  const reset = () => {
    setOtpSent(false);
    setOtp(["", "", "", "", "", ""]);
    setError(null);
  };

  const step = otpSent ? 1 : 0;

  return (
    <div className="grid min-h-screen bg-card lg:grid-cols-2">
      {/* ------------------------------------------------------------- form */}
      <main className="flex min-h-screen flex-col px-5 py-6 sm:px-10 xl:px-14">
        <header className="flex items-center justify-between gap-4">
          <Logo width={136} />
          <label className="relative flex h-10 items-center gap-2 rounded-xl px-3 text-[13px] font-semibold transition-colors focus-within:outline-2 focus-within:outline-brand hover:bg-surface">
            <Globe className="size-4 text-secondary-foreground" />
            <select
              aria-label="Language"
              className="cursor-pointer appearance-none bg-transparent pr-5 outline-none"
            >
              <option>English</option>
              <option>العربية</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 size-3.5 text-secondary-foreground" />
          </label>
        </header>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10 [@media(max-height:820px)]:py-5">
          {/* progress */}
          <ol className="grid grid-cols-3 gap-2">
            {["Identify", "Verify", "Travel"].map((s, i) => (
              <li
                key={s}
                aria-current={i === step ? "step" : undefined}
                className={cn(
                  "border-t-2 pt-2 text-[12.5px] font-semibold transition-colors duration-300",
                  i <= step ? "border-brand text-ink" : "border-muted text-secondary-foreground",
                )}
              >
                <span className="flex items-center gap-1.5">
                  {i < step ? <Check className="size-3.5" strokeWidth={3} /> : <span>{i + 1}</span>}
                  {s}
                </span>
              </li>
            ))}
          </ol>

          <h1 className="mt-8 text-[28px] leading-tight font-semibold tracking-[-0.02em] text-ink [@media(max-height:820px)]:mt-6">
            <span className="mb-1 block text-[15px] leading-snug font-normal tracking-normal text-secondary-foreground">
              {otpSent ? "Almost there," : "Welcome to"}
            </span>
            {otpSent ? "Check your inbox" : "Smarter Business Travel"}
          </h1>

          {!otpSent ? (
            <div>
              <div className="mt-7 flex gap-6 border-b border-border [@media(max-height:820px)]:mt-5">
                {(
                  [
                    ["email", "Email ID", Mail],
                    ["employee", "Employee Number", BadgeCheck],
                  ] as const
                ).map(([key, label, Icon]) => (
                  <button
                    key={key}
                    aria-pressed={mode === key}
                    onClick={() => {
                      setMode(key);
                      setValue("");
                      setError(null);
                    }}
                    className={cn(
                      "-mb-px flex h-11 items-center gap-2 border-b-2 text-[14px] font-semibold transition-colors",
                      mode === key
                        ? "border-brand text-ink"
                        : "border-transparent text-secondary-foreground hover:text-ink",
                    )}
                  >
                    <Icon className="size-4" />
                    {label}
                  </button>
                ))}
              </div>

              <TextInput
                className="mt-5 h-12 rounded-xl"
                invalid={!!error}
                leading={mode === "email" ? <Mail /> : <BadgeCheck />}
                placeholder={
                  mode === "email" ? "Enter your email ID" : "Enter your employee number"
                }
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendOtp()}
                aria-label={mode === "email" ? "Email ID" : "Employee number"}
                aria-invalid={!!error}
              />
              {error ? (
                <p role="alert" className="mt-2 text-[13px] font-medium text-destructive">
                  {error}
                </p>
              ) : null}

              <label className="mt-4 flex w-fit cursor-pointer items-center gap-2.5 text-[13.5px] font-medium text-secondary-foreground">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="size-[18px] accent-brand"
                />
                Remember this device for 30 days
              </label>

              <Button
                variant="lime"
                size="lg"
                loading={loading}
                onClick={sendOtp}
                className="mt-6 h-12 w-full rounded-xl [@media(max-height:820px)]:mt-5"
                icon={<ArrowRight className="size-5" />}
              >
                Send OTP
              </Button>

              <p className="mt-7 mb-3 text-[13px] text-secondary-foreground first-letter:uppercase [@media(max-height:820px)]:mt-5">
                or continue with
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "Company SSO", icon: <KeyRound className="size-4 shrink-0" /> },
                  { label: "Microsoft", icon: <MicrosoftMark /> },
                  { label: "Google", icon: <GoogleMark /> },
                ].map((p) => (
                  <button
                    key={p.label}
                    aria-label={p.label}
                    onClick={() =>
                      setSsoNote(`${p.label} sign-in is enabled by your company admin.`)
                    }
                    className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border text-[13px] font-semibold whitespace-nowrap transition-colors hover:border-ink/40 hover:bg-surface"
                  >
                    {p.icon}
                    <span className="hidden sm:inline">{p.label}</span>
                  </button>
                ))}
              </div>
              {ssoNote ? (
                <p
                  role="status"
                  className="mt-3 flex animate-in items-center gap-2 text-[13px] text-secondary-foreground fade-in"
                >
                  <Info className="size-4 shrink-0" /> {ssoNote}
                </p>
              ) : null}
            </div>
          ) : (
            <div>
              <div className="mt-7 flex items-center justify-between gap-4 border-y border-border py-4">
                <span className="flex min-w-0 items-center gap-3">
                  {mode === "email" ? (
                    <Mail className="size-5 shrink-0 text-lime-500" />
                  ) : (
                    <BadgeCheck className="size-5 shrink-0 text-lime-500" />
                  )}
                  <span className="min-w-0">
                    <span className="block text-[12.5px] text-secondary-foreground">
                      Code sent to
                    </span>
                    <span className="block truncate text-[15px] font-semibold">{value}</span>
                  </span>
                </span>
                <button
                  onClick={reset}
                  className="h-10 shrink-0 rounded-xl border border-border px-4 text-[13px] font-semibold transition-colors hover:border-ink/40 hover:bg-surface"
                >
                  Change
                </button>
              </div>

              <p className="mt-6 mb-3 text-[14px] font-medium text-secondary-foreground">
                Enter the 6-digit code
              </p>
              <OtpInput value={otp} onChange={setOtp} />
              {error ? (
                <p role="alert" className="mt-2 text-[13px] font-medium text-destructive">
                  {error}
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[13px] text-secondary-foreground">
                <span className="flex items-center gap-1.5">
                  <Clock className="size-4" /> Code expires in 10 minutes
                </span>
                {resendIn > 0 ? (
                  <span className="font-medium tabular-nums">
                    Resend in 0:{String(resendIn).padStart(2, "0")}
                  </span>
                ) : (
                  <button
                    onClick={() => {
                      setOtp(["", "", "", "", "", ""]);
                      setResendIn(30);
                    }}
                    className={textLink}
                  >
                    Resend code
                  </button>
                )}
              </div>

              <Button
                variant="lime"
                size="lg"
                loading={verifying}
                onClick={verify}
                disabled={code.length < 6}
                className="mt-7 h-12 w-full rounded-xl"
                icon={<ArrowRight className="size-5" />}
              >
                Verify &amp; Continue
              </Button>
            </div>
          )}

          <p className="mt-6 text-[14px] text-secondary-foreground">
            New to TravGenie? <button className={textLink}>Request access</button>
          </p>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] font-medium text-secondary-foreground [@media(max-height:760px)]:hidden">
            {[
              { icon: Lock, label: "Encrypted sign-in" },
              { icon: ShieldCheck, label: "Policy compliant" },
              { icon: Headphones, label: "24/7 travel desk" },
            ].map((t) => (
              <li key={t.label} className="flex items-center gap-1.5">
                <t.icon className="size-3.5" />
                {t.label}
              </li>
            ))}
          </ul>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[13px] text-secondary-foreground">
          <p>
            Need help? <button className={textLink}>Contact Support</button>
          </p>
          <p className="flex gap-4">
            <button className="hover:text-ink">Privacy</button>
            <button className="hover:text-ink">Terms</button>
            <span>© 2026 TravGenie</span>
          </p>
        </footer>
      </main>

      <SidePanel variant={variant} />
    </div>
  );
}

const textLink =
  "font-semibold text-ink underline decoration-brand-200 decoration-2 underline-offset-4 transition-colors hover:decoration-brand";

/* ------------------------------------------------------------ side panel */

const FEATURES = [
  {
    icon: Plane,
    title: "Corporate fares",
    sub: "Negotiated airline & hotel rates on every search.",
  },
  {
    icon: ShieldCheck,
    title: "Policy checks",
    sub: "Every booking is checked against your policy instantly.",
  },
  {
    icon: CircleCheckBig,
    title: "Fast approvals",
    sub: "Managers approve out-of-policy trips in one tap.",
  },
];

function SidePanel({ variant }: { variant: Variant }) {
  return (
    <aside className="hidden border-l border-border bg-surface px-10 py-6 lg:flex lg:items-center lg:justify-center">
      <div className="w-full max-w-[520px]">
        <p className="text-[14px] text-secondary-foreground">Corporate Business Travel</p>
        <p className="mt-1 text-[28px] leading-tight font-semibold tracking-[-0.02em]">
          Travel for a Bigger Tomorrow
        </p>

        <img
          src={variant === "dubai" ? dubaiSkyline : skyClouds}
          alt=""
          className="mt-6 h-[26vh] max-h-[260px] w-full rounded-xl object-cover"
        />

        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-[13px] text-secondary-foreground">Next trip</p>
            <p className="mt-1 flex items-center gap-2 text-[20px] font-semibold">
              MCT <ArrowRight className="size-4 text-secondary-foreground" /> DXB
            </p>
            <p className="mt-1 text-[13px] text-secondary-foreground">WY 611 · 12A</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-[13px] text-secondary-foreground">Within policy</p>
            <p className="mt-1 text-[20px] font-semibold">92%</p>
            <div className="mt-3 h-1.5 rounded-full bg-muted">
              <div className="h-full w-[92%] rounded-full bg-lime-500" />
            </div>
          </div>
          <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 text-[13px]">
            <span className="flex items-center gap-1.5 font-semibold text-success-text">
              <Check className="size-4" /> Trip approved
            </span>
            <span className="text-secondary-foreground">Dubai · 12 – 15 Nov · USD 420</span>
          </div>
        </div>

        <ul className="mt-6 space-y-3">
          {FEATURES.map((f) => (
            <li key={f.title} className="flex gap-3">
              <f.icon className="mt-0.5 size-4 shrink-0 text-lime-500" />
              <span>
                <span className="block text-[14px] font-semibold">{f.title}</span>
                <span className="block text-[13px] text-secondary-foreground">{f.sub}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

function MicrosoftMark() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
      <rect x="0" y="0" width="7.5" height="7.5" fill="#F25022" />
      <rect x="8.5" y="0" width="7.5" height="7.5" fill="#7FBA00" />
      <rect x="0" y="8.5" width="7.5" height="7.5" fill="#00A4EF" />
      <rect x="8.5" y="8.5" width="7.5" height="7.5" fill="#FFB900" />
    </svg>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1C3.4 21.4 7.4 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.4 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.6.4-2.4V6.5H1.4C.5 8.2 0 10 0 12s.5 3.8 1.4 5.5l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.4 0 3.4 2.6 1.4 6.5l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"
      />
    </svg>
  );
}

/** Six single-digit boxes that behave like one code field. */
function OtpInput({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const focus = (i: number) => {
    const el = refs.current[Math.max(0, Math.min(value.length - 1, i))];
    el?.focus();
    el?.select();
  };

  useEffect(() => {
    focus(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Write digits starting at box `from` (handles typing, paste and SMS autofill). */
  const fill = (from: number, raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return;
    const next = [...value];
    let i = from;
    for (const d of digits) {
      if (i >= next.length) break;
      next[i++] = d;
    }
    onChange(next);
    focus(i >= next.length ? next.length - 1 : i);
  };

  return (
    <div className="flex gap-2" role="group" aria-label="One-time password">
      {value.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={digit}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`OTP digit ${i + 1}`}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const typed = e.target.value;
            if (!typed) {
              const next = [...value];
              next[i] = "";
              onChange(next);
              return;
            }
            // Typing into a box that already holds a digit: keep only the new character.
            let incoming = typed;
            if (digit && typed.length === 2) {
              incoming = typed.startsWith(digit) ? typed.slice(1) : typed.slice(0, -1);
            }
            fill(i, incoming);
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !value[i] && i > 0) {
              e.preventDefault();
              const next = [...value];
              next[i - 1] = "";
              onChange(next);
              focus(i - 1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              focus(i - 1);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              focus(i + 1);
            }
          }}
          onPaste={(e) => {
            e.preventDefault();
            fill(i, e.clipboardData.getData("text"));
          }}
          className="h-14 w-full min-w-0 rounded-xl border border-border bg-surface text-center text-xl font-semibold caret-transparent outline-none transition-shadow focus:border-brand focus:bg-card focus:shadow-[0_0_0_4px_rgba(232,180,74,0.45)]"
        />
      ))}
    </div>
  );
}
