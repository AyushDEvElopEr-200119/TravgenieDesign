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
import genieGold from "@/assets/genie-gold.png";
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

  return (
    <div className="min-h-screen bg-canvas p-3">
      <div className="grid min-h-[calc(100vh-1.5rem)] gap-3 lg:grid-cols-[1.15fr_1fr]">
        <VisualPanel variant={variant} />

        {/* ----------------------------------------------------------- form */}
        <div className="relative flex flex-col overflow-hidden rounded-[32px] border border-border bg-card px-6 py-6 sm:px-10">
          <div className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-lime-400/30 blur-3xl" />

          {/* top row */}
          <div className="relative flex items-center justify-between gap-3">
            <span className="lg:hidden">
              <Logo width={130} />
            </span>
            <span className="hidden text-[12.5px] text-secondary-foreground lg:inline">
              New to TravGenie?{" "}
              <button className="font-bold text-ink underline decoration-lime-500 decoration-2 underline-offset-4 hover:decoration-ink">
                Request access
              </button>
            </span>
            <label className="relative flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-[12px] font-bold">
              <Globe className="size-3.5 text-muted-foreground" />
              <select aria-label="Language" className="appearance-none bg-transparent pr-3 outline-none">
                <option>English</option>
                <option>العربية</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 size-3 text-muted-foreground" />
            </label>
          </div>

          <div className="relative mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-8 [@media(max-height:820px)]:py-5">
            {/* step indicator */}
            <ol className="mb-7 flex items-center [@media(max-height:820px)]:mb-5 gap-2 text-[11.5px] font-bold">
              {["Identify", "Verify", "Travel"].map((s, i) => {
                const step = otpSent ? 1 : 0;
                const done = i < step;
                const current = i === step;
                return (
                  <li key={s} className="flex items-center gap-2">
                    <span
                      className={cn(
                        "flex h-7 items-center gap-1.5 rounded-full px-2.5 transition-colors",
                        current && "bg-ink text-white",
                        done && "bg-lime-400 text-ink",
                        !current && !done && "bg-muted text-muted-foreground",
                      )}
                    >
                      {done ? <Check className="size-3.5" strokeWidth={3} /> : <span>{i + 1}</span>}
                      {s}
                    </span>
                    {i < 2 ? <span className={cn("h-px w-5", done ? "bg-ink" : "bg-border")} /> : null}
                  </li>
                );
              })}
            </ol>

            <p className="font-display text-[24px] text-muted-foreground italic">
              {otpSent ? "Almost there," : "Welcome to"}
            </p>
            <h1 className="font-display text-[48px] leading-[0.92] tracking-[-0.03em] text-ink sm:text-[58px] [@media(max-height:820px)]:sm:text-[50px]">
              {otpSent ? (
                <>
                  Check your <em className="bg-[linear-gradient(transparent_64%,var(--lime-400)_64%)] px-1">inbox</em>
                </>
              ) : (
                <>
                  Smarter
                  <br />
                  Business <em className="bg-[linear-gradient(transparent_64%,var(--lime-400)_64%)] px-1">Travel</em>
                </>
              )}
            </h1>

            {!otpSent ? (
              <div className="animate-in fade-in duration-300">
                <div className="mt-7 grid h-12 grid-cols-2 [@media(max-height:820px)]:mt-5 rounded-full bg-muted p-1">
                  {(
                    [
                      ["email", "Email ID", Mail],
                      ["employee", "Employee Number", BadgeCheck],
                    ] as const
                  ).map(([key, label, Icon]) => (
                    <button
                      key={key}
                      onClick={() => {
                        setMode(key);
                        setValue("");
                        setError(null);
                      }}
                      className={cn(
                        "flex items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold transition-all duration-200",
                        mode === key
                          ? "bg-card text-ink shadow-[0_1px_3px_rgba(18,20,24,0.12)]"
                          : "text-secondary-foreground hover:text-ink",
                      )}
                    >
                      <Icon className="size-3.5" />
                      {label}
                    </button>
                  ))}
                </div>

                <TextInput
                  className="mt-4 h-14"
                  invalid={!!error}
                  leading={mode === "email" ? <Mail /> : <BadgeCheck />}
                  placeholder={mode === "email" ? "Enter your email ID" : "Enter your employee number"}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendOtp()}
                  aria-label={mode === "email" ? "Email ID" : "Employee number"}
                />
                {error ? <p className="mt-1.5 text-xs font-medium text-destructive">{error}</p> : null}

                <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-[12.5px] font-semibold text-secondary-foreground">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="size-4 accent-[#121418]"
                  />
                  Remember this device for 30 days
                </label>

                <Button
                  size="lg"
                  loading={loading}
                  onClick={sendOtp}
                  className="mt-5 h-14 w-full"
                  icon={<ArrowRight className="size-5" />}
                >
                  Send OTP
                </Button>

                <div className="my-5 flex items-center gap-3 text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                  <span className="h-px flex-1 bg-border" /> or continue with <span className="h-px flex-1 bg-border" />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Company SSO", icon: <KeyRound className="size-4" /> },
                    { label: "Microsoft", icon: <MicrosoftMark /> },
                    { label: "Google", icon: <GoogleMark /> },
                  ].map((p) => (
                    <button
                      key={p.label}
                      onClick={() => setSsoNote(`${p.label} sign-in is enabled by your company admin.`)}
                      className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-border text-[12.5px] font-bold transition-colors hover:border-ink hover:bg-surface"
                    >
                      {p.icon}
                      <span className="hidden sm:inline">{p.label}</span>
                    </button>
                  ))}
                </div>
                {ssoNote ? (
                  <p className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-surface px-3 py-2 text-[12px] text-secondary-foreground animate-in fade-in">
                    <Info className="size-3.5 shrink-0" /> {ssoNote}
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="mt-7 flex items-center justify-between gap-3 rounded-2xl bg-surface p-3">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-ink text-lime-400">
                      {mode === "email" ? <Mail className="size-4" /> : <BadgeCheck className="size-4" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-semibold text-muted-foreground">Code sent to</span>
                      <span className="block truncate text-[13.5px] font-extrabold">{value}</span>
                    </span>
                  </span>
                  <button
                    onClick={reset}
                    className="shrink-0 rounded-full border border-border bg-card px-3 py-1.5 text-[12px] font-bold transition-colors hover:border-ink"
                  >
                    Change
                  </button>
                </div>

                <p className="mt-5 mb-2.5 text-[13px] text-secondary-foreground">Enter the 6-digit code</p>
                <OtpInput value={otp} onChange={setOtp} />
                {error ? <p className="mt-1.5 text-xs font-medium text-destructive">{error}</p> : null}

                <div className="mt-3 flex items-center justify-between text-[12.5px]">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="size-3.5" /> Code expires in 10 minutes
                  </span>
                  {resendIn > 0 ? (
                    <span className="font-semibold text-muted-foreground">Resend in 0:{String(resendIn).padStart(2, "0")}</span>
                  ) : (
                    <button
                      onClick={() => {
                        setOtp(["", "", "", "", "", ""]);
                        setResendIn(30);
                      }}
                      className="font-bold text-ink underline decoration-lime-500 decoration-2 underline-offset-4"
                    >
                      Resend code
                    </button>
                  )}
                </div>

                <Button
                  size="lg"
                  loading={verifying}
                  onClick={verify}
                  disabled={code.length < 6}
                  className="mt-6 h-14 w-full"
                  icon={<ArrowRight className="size-5" />}
                >
                  Verify &amp; Continue
                </Button>
              </div>
            )}

            {/* trust row */}
            <ul className="mt-7 grid grid-cols-3 gap-2 text-[11px] [@media(max-height:900px)]:hidden font-semibold text-secondary-foreground">
              {[
                { icon: Lock, label: "Encrypted sign-in" },
                { icon: ShieldCheck, label: "Policy compliant" },
                { icon: Headphones, label: "24/7 travel desk" },
              ].map((t) => (
                <li key={t.label} className="flex flex-col items-center gap-1.5 rounded-2xl bg-surface px-2 py-3 text-center">
                  <t.icon className="size-4 text-ink" />
                  {t.label}
                </li>
              ))}
            </ul>
          </div>

          {/* footer */}
          <div className="relative flex flex-wrap items-center justify-between gap-3 text-[12px] text-secondary-foreground">
            <p>
              Need help?{" "}
              <button className="font-bold text-ink underline decoration-lime-500 decoration-2 underline-offset-4 hover:decoration-ink">
                Contact Support
              </button>
            </p>
            <p className="flex gap-4">
              <button className="hover:text-ink">Privacy</button>
              <button className="hover:text-ink">Terms</button>
              <span>© 2026 TravGenie</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- visual panel */

function VisualPanel({ variant }: { variant: Variant }) {
  const features = [
    { icon: Plane, title: "Corporate fares", sub: "Negotiated airline & hotel rates on every search." },
    { icon: ShieldCheck, title: "Policy checks", sub: "Every booking is checked against your policy instantly." },
    { icon: CircleCheckBig, title: "Fast approvals", sub: "Managers approve out-of-policy trips in one tap." },
  ];
  const [active, setActive] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setActive((i) => (i + 1) % features.length), 3500);
    return () => window.clearInterval(t);
  }, [features.length]);
  const f = features[active]!;
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => (mq.matches ? v.pause() : void v.play().catch(() => {}));
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const bars = [52, 64, 58, 72, 68, 84, 92];

  return (
    <div className="relative hidden flex-col overflow-hidden rounded-[32px] bg-ink p-7 text-white lg:flex xl:p-8">
      {/* background video */}
      {variant === "dubai" ? (
        <img src={dubaiSkyline} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        <video
          ref={videoRef}
          className="absolute inset-0 size-full object-cover"
          src="/videos/login-sky.webm"
          poster="/videos/login-sky-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/15 to-ink/75" />
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_45%)]" />

      {/* top row */}
      <div className="relative flex items-center justify-between">
        <Logo width={140} tone="white" />
        <span className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11.5px] font-bold backdrop-blur-md">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-lime-400 opacity-70" />
            <span className="relative inline-flex size-2 rounded-full bg-lime-400" />
          </span>
          Corporate Business Travel
        </span>
      </div>

      {/* headline */}
      <div className="relative mt-8 [@media(max-height:820px)]:mt-5">
        <p className="font-display text-[44px] leading-[0.92] text-white/85 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] xl:text-[54px]">Travel for</p>
        <p className="font-display text-[52px] leading-[0.9] text-lime-400 italic drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] xl:text-[66px]">a Bigger Tomorrow</p>
      </div>

      {/* bento */}
      <div className="relative mt-6 grid min-h-0 flex-1 grid-cols-12 grid-rows-2 gap-3">
        {/* genie tile */}
        <div className="relative col-span-6 row-span-2 overflow-hidden rounded-[24px] border border-white/20 bg-white/[0.08] backdrop-blur-[3px]">
          <div className="pointer-events-none absolute top-1/4 left-1/2 size-48 -translate-x-1/2 rounded-full bg-amber-300/30 blur-3xl" />
          <img
            src={genieGold}
            alt=""
            className="absolute top-[10%] left-1/2 h-[52%] -translate-x-1/2 animate-[genie-float_6s_ease-in-out_infinite] object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.45)]"
          />
          <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl border border-white/15 bg-ink/55 p-3 backdrop-blur-xl">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-lime-400 text-ink">
              <Check className="size-4" strokeWidth={3} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-extrabold">Trip approved</span>
              <span className="block truncate text-[11px] text-white/60">Dubai · 12 – 15 Nov · USD 420</span>
            </span>
          </div>
        </div>

        {/* compliance tile */}
        <div className="col-span-6 flex flex-col justify-between overflow-hidden rounded-[24px] bg-lime-400/95 p-4 text-ink shadow-[0_20px_50px_-20px_rgba(232,180,74,0.6)] backdrop-blur-md">
          <div className="flex items-start justify-between">
            <span className="text-[12px] font-bold text-ink/65">Within policy</span>
            <ShieldCheck className="size-4 text-ink/60" />
          </div>
          <div className="flex items-end justify-between gap-3">
            <p className="text-[40px] leading-none font-extrabold tracking-[-0.05em] xl:text-[46px]">92%</p>
            <div className="flex h-12 items-end gap-1">
              {bars.map((h, i) => (
                <span
                  key={i}
                  className={cn("w-2 rounded-full", i === bars.length - 1 ? "bg-ink" : "bg-ink/25")}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* route tile */}
        <div className="col-span-3 flex flex-col justify-between rounded-[24px] border border-white/15 bg-ink/35 p-4 backdrop-blur-xl">
          <span className="text-[10.5px] font-bold tracking-[0.12em] text-white/50 uppercase">Next trip</span>
          <div>
            <p className="font-display text-[28px] leading-none">MCT</p>
            <span className="relative my-1.5 block h-5">
              <span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-white/25" />
              <span className="absolute top-0 left-0 flex size-5 animate-[route-fly_3.5s_ease-in-out_infinite] items-center justify-center rounded-full bg-lime-400 text-ink">
                <Plane className="size-3 rotate-45" />
              </span>
            </span>
            <p className="text-right font-display text-[28px] leading-none">DXB</p>
          </div>
          <span className="text-[11px] text-white/55">WY 611 · 12A</span>
        </div>

        {/* feature carousel tile */}
        <div className="col-span-3 flex flex-col justify-between rounded-[24px] border border-white/15 bg-ink/35 p-4 backdrop-blur-xl">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/10 text-lime-400">
            <f.icon className="size-4" />
          </span>
          <div key={active} className="animate-in fade-in slide-in-from-bottom-1 duration-500">
            <p className="text-[14px] leading-tight font-extrabold">{f.title}</p>
            <p className="mt-1 text-[11px] leading-snug text-white/55">{f.sub}</p>
          </div>
          <div className="flex gap-1.5">
            {features.map((x, i) => (
              <button
                key={x.title}
                aria-label={`Show ${x.title}`}
                onClick={() => setActive(i)}
                className={cn("h-1.5 rounded-full transition-all", i === active ? "w-5 bg-lime-400" : "w-1.5 bg-white/30")}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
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
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1C3.4 21.4 7.4 24 12 24z" />
      <path fill="#FBBC05" d="M5.4 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.6.4-2.4V6.5H1.4C.5 8.2 0 10 0 12s.5 3.8 1.4 5.5l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.4 0 3.4 2.6 1.4 6.5l4 3.1C6.3 6.9 8.9 4.8 12 4.8z" />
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
          className="h-14 w-full min-w-0 rounded-2xl border border-border bg-surface text-center text-xl font-extrabold caret-transparent outline-none transition-shadow focus:border-ink focus:bg-card focus:shadow-[0_0_0_4px_rgba(232,180,74,0.45)]"
        />
      ))}
    </div>
  );
}
