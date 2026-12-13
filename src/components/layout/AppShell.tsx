import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  Bus,
  Car,
  CircleCheckBig,
  CircleHelp,
  House,
  Menu,
  MoreHorizontal,
  Plane,
  Search,
  ShieldCheck,
  TicketCheck,
  TramFront,
  User,
  X,
} from "lucide-react";
import nightBuilding from "@/assets/night-building.jpg";
import { Logo } from "@/components/brand/Logo";
import { NotificationDropdown } from "@/components/layout/NotificationDropdown";
import { UserProfileMenu } from "@/components/layout/UserProfileMenu";
import { cn } from "@/lib/utils";

export type NavKey =
  | "dashboard"
  | "flights"
  | "hotels"
  | "trips"
  | "approvals"
  | "policies"
  | "reports"
  | "notifications"
  | "profile";

export type ServiceTab = "flight" | "hotel" | "train" | "bus" | "car" | "more";

type NavItem = { key: NavKey; label: string; icon: typeof Plane; to?: string; badge?: string };

const groups: { title: string; items: NavItem[] }[] = [
  {
    title: "Book",
    items: [
      { key: "dashboard", label: "Dashboard", icon: House, to: "/dashboard" },
      { key: "flights", label: "Book Flight", icon: Plane, to: "/flights" },
      { key: "hotels", label: "Book Hotel", icon: Building2, to: "/hotels" },
    ],
  },
  {
    title: "Manage",
    items: [
      { key: "trips", label: "My Trips", icon: Briefcase, to: "/trips" },
      { key: "approvals", label: "Approvals", icon: CircleCheckBig, badge: "3", to: "/approvals" },
      { key: "policies", label: "Travel Policy", icon: ShieldCheck, to: "/policies" },
      { key: "reports", label: "Reports", icon: BarChart3, to: "/reports" },
    ],
  },
  {
    title: "Account",
    items: [
      { key: "notifications", label: "Notifications", icon: Bell, to: "/notifications" },
      { key: "profile", label: "My Profile", icon: User, to: "/profile" },
    ],
  },
];

export const serviceTabs: { key: ServiceTab; label: string; icon: typeof Plane; to?: string }[] = [
  { key: "flight", label: "Flight", icon: Plane, to: "/flights" },
  { key: "hotel", label: "Hotel", icon: Building2, to: "/hotels" },
  { key: "train", label: "Train", icon: TramFront },
  { key: "bus", label: "Bus", icon: Bus },
  { key: "car", label: "Car", icon: Car },
  { key: "more", label: "More", icon: MoreHorizontal },
];

/* ------------------------------------------------------------------ Sidebar */

function SidebarContent({ active, onNavigate }: { active?: NavKey | undefined; onNavigate?: (() => void) | undefined }) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[28px] bg-ink text-white">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_45%)]" />

      <div className="relative px-5 pt-6 pb-4">
        <Link to="/dashboard" search={{ variant: "A" }} onClick={onNavigate} aria-label="TravGenie home">
          <Logo width={138} tone="white" />
        </Link>
      </div>

      <nav className="no-scrollbar relative flex-1 space-y-5 overflow-y-auto px-3 pt-2">
        {groups.map((group) => (
          <div key={group.title}>
            <p className="eyebrow px-3 pb-2 text-[10px] text-white/35">{group.title}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = item.key === active;
                const inner = (
                  <>
                    <span
                      className={cn(
                        "flex size-8 items-center justify-center rounded-xl transition-colors",
                        isActive ? "bg-ink text-lime-400" : "bg-white/5 text-white/70 group-hover:text-white",
                      )}
                    >
                      <item.icon className="size-[16px]" />
                    </span>
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.badge ? (
                      <span
                        className={cn(
                          "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10.5px] font-bold",
                          isActive ? "bg-ink text-lime-400" : "bg-lime-400 text-ink",
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </>
                );
                const cls = cn(
                  "group flex h-11 w-full items-center gap-3 rounded-2xl px-1.5 pr-3 text-[13.5px] font-semibold transition-colors duration-150",
                  isActive ? "bg-lime-400 text-ink" : "text-white/75 hover:bg-white/[0.06] hover:text-white",
                );
                return (
                  <li key={item.key}>
                    {item.to ? (
                      <Link
                        to={item.to}
                        search={(item.to === "/dashboard" ? { variant: "A" } : {}) as any}
                        onClick={onNavigate}
                        className={cls}
                      >
                        {inner}
                      </Link>
                    ) : (
                      <button className={cls}>{inner}</button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="relative m-3 overflow-hidden rounded-[22px]">
        <img src={nightBuilding} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/20" />
        <div className="relative px-4 pt-16 pb-4">
          <p className="font-display text-[22px] leading-[1.05] text-white">
            Business Travel for <em className="text-lime-400">a Bigger Tomorrow</em>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- TopBar */

function TopBar({
  user,
  service,
  search,
  onMenu,
}: {
  user?: { initials: string; name: string } | undefined;
  service?: ServiceTab | undefined;
  search?: boolean | undefined;
  onMenu: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 bg-canvas/85 backdrop-blur-xl">
      <div className="flex h-[72px] items-center gap-3 px-4 lg:px-8">
        <button
          onClick={onMenu}
          aria-label="Open menu"
          className="flex size-10 items-center justify-center rounded-full border border-border bg-card lg:hidden"
        >
          <Menu className="size-[18px]" />
        </button>
        <Link to="/dashboard" search={{ variant: "A" }} className="lg:hidden">
          <Logo width={108} />
        </Link>

        {search ? (
          <div className="hidden h-11 max-w-[460px] flex-1 items-center gap-2.5 rounded-full border border-border bg-card px-4 transition-shadow focus-within:border-ink focus-within:shadow-[0_0_0_4px_rgba(232,180,74,0.45)] md:flex">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <input
              aria-label="Search flights or hotels"
              placeholder="Search flights or hotels by city, airport or hotel name..."
              className="h-full w-full bg-transparent text-[13.5px] font-medium outline-none placeholder:font-normal placeholder:text-muted-foreground"
            />
          </div>
        ) : null}

        {!search ? (
          <nav className="no-scrollbar hidden min-w-0 shrink items-center gap-1 overflow-x-auto rounded-full border border-border bg-card p-1 md:flex">
            {serviceTabs.map((tab) => {
              const isActive = tab.key === service;
              const cls = cn(
                "flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors",
                isActive ? "bg-ink text-white" : "text-secondary-foreground hover:bg-muted hover:text-ink",
              );
              const content = (
                <>
                  <tab.icon className={cn("size-[15px] shrink-0", isActive && "text-lime-400")} />
                  <span className={cn(!isActive && "hidden xl:inline")}>{tab.label}</span>
                </>
              );
              return tab.to ? (
                <Link key={tab.key} to={tab.to} className={cls} title={tab.label} aria-label={tab.label}>
                  {content}
                </Link>
              ) : (
                <button key={tab.key} className={cls} title={tab.label} aria-label={tab.label}>
                  {content}
                </button>
              );
            })}
          </nav>
        ) : null}

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
          <Link
            to="/policies"
            title="Corporate Policies"
            aria-label="Corporate Policies"
            className="hidden h-10 min-w-10 items-center justify-center gap-2 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap text-secondary-foreground transition-colors hover:bg-card hover:text-ink xl:flex 2xl:px-3.5"
            activeProps={{ className: "!bg-card !text-ink" }}
          >
            <ShieldCheck className="size-4 shrink-0" /> <span className="hidden 2xl:inline">Corporate Policies</span>
          </Link>
          <Link
            to="/trips"
            search={{} as any}
            title="My Trips"
            aria-label="My Trips"
            className="hidden h-10 min-w-10 items-center justify-center gap-2 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap text-secondary-foreground transition-colors hover:bg-card hover:text-ink xl:flex 2xl:px-3.5"
            activeProps={{ className: "!bg-card !text-ink" }}
          >
            <TicketCheck className="size-4 shrink-0" /> <span className="hidden 2xl:inline">My Trips</span>
          </Link>
          <button
            title="Help"
            aria-label="Help"
            className="hidden h-10 min-w-10 items-center justify-center gap-2 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap text-secondary-foreground transition-colors hover:bg-card hover:text-ink sm:flex 2xl:px-3.5"
          >
            <CircleHelp className="size-4 shrink-0" /> <span className="hidden 2xl:inline">Help</span>
          </button>
          <span className="mx-1 hidden h-6 w-px bg-border sm:block" />
          <NotificationDropdown />
          {user ? <UserProfileMenu user={user} /> : <UserProfileMenu />}
        </div>
      </div>

      {!search ? (
        <nav className="no-scrollbar flex items-center gap-1 overflow-x-auto px-4 pb-3 md:hidden">
          {serviceTabs.map((tab) => {
            const isActive = tab.key === service;
            const cls = cn(
              "flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold",
              isActive ? "border-ink bg-ink text-white" : "border-border bg-card text-secondary-foreground",
            );
            return tab.to ? (
              <Link key={tab.key} to={tab.to} className={cls}>
                <tab.icon className="size-[15px]" /> {tab.label}
              </Link>
            ) : (
              <button key={tab.key} className={cls}>
                <tab.icon className="size-[15px]" /> {tab.label}
              </button>
            );
          })}
        </nav>
      ) : null}
    </header>
  );
}

/* ------------------------------------------------------------------- Shell */

export function AppShell({
  active,
  service,
  user,
  search,
  children,
  className,
}: {
  active?: NavKey;
  service?: ServiceTab | undefined;
  user?: { initials: string; name: string } | undefined;
  search?: boolean | undefined;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-canvas lg:pl-[256px]">
      <aside className="not-print fixed inset-y-3 left-3 z-40 hidden w-[232px] lg:block">
        <SidebarContent active={active} />
      </aside>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-3 left-3 w-[260px] animate-in slide-in-from-left-4 duration-200">
            <SidebarContent active={active} onNavigate={() => setOpen(false)} />
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute top-5 -right-12 flex size-10 items-center justify-center rounded-full bg-card"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      ) : null}

      <div className="min-w-0">
        <TopBar user={user} service={service} search={search} onMenu={() => setOpen(true)} />
        <main className={cn("px-4 pb-14 lg:px-8", className)}>{children}</main>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- PageHeader */

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-5 pt-4 pb-7", className)}>
      <div className="min-w-0">
        {eyebrow ? (
          <p className="eyebrow mb-3 inline-flex items-center gap-2 text-secondary-foreground">
            <span className="size-1.5 rounded-full bg-lime-500" />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-[44px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[56px]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-3 max-w-[560px] text-[15px] text-secondary-foreground">{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
