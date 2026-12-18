import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  ChevronRight,
  ArrowRight,
  HandCoins,
  Plane,
  Building2,
  FileText,
  Info,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

type NotificationCategory = "all" | "travel" | "approvals" | "policy" | "system";

interface NotificationItem {
  id: string;
  category: "travel" | "approvals" | "policy" | "system";
  title: string;
  message: string;
  time: string;
  unread: boolean;
  iconBg: string;
  iconColor: string;
  icon: typeof Bell;
  link?: string;
}

const initialNotifications: NotificationItem[] = [
  {
    id: "notif-1",
    category: "approvals",
    title: "Approval Required",
    message: "Your flight booking TG264876 to Bangalore requires approval.",
    time: "10 mins ago",
    unread: true,
    iconBg: "bg-warning-bg",
    iconColor: "text-warning",
    icon: HandCoins,
    link: "/trips",
  },
  {
    id: "notif-2",
    category: "travel",
    title: "Flight Change",
    message: "Your flight to Dubai has been rescheduled. Check details.",
    time: "1 hour ago",
    unread: true,
    iconBg: "bg-cobalt-50",
    iconColor: "text-cobalt",
    icon: Plane,
    link: "/trips",
  },
  {
    id: "notif-3",
    category: "travel",
    title: "Hotel Booking Confirmed",
    message: "Your hotel booking at Rove Downtown Dubai is confirmed.",
    time: "3 hours ago",
    unread: false,
    iconBg: "bg-success-bg",
    iconColor: "text-success-text",
    icon: Building2,
    link: "/trips",
  },
  {
    id: "notif-4",
    category: "policy",
    title: "Policy Reminder",
    message: "Advance booking is required for international travel.",
    time: "1 day ago",
    unread: false,
    iconBg: "bg-lime-100",
    iconColor: "text-lime-800",
    icon: FileText,
    link: "/policies",
  },
  {
    id: "notif-5",
    category: "policy",
    title: "New Corporate Policy",
    message: "Updated hotel policy is now effective.",
    time: "2 days ago",
    unread: false,
    iconBg: "bg-muted",
    iconColor: "text-secondary-foreground",
    icon: Info,
    link: "/policies",
  },
];

export function NotificationDropdown({ className }: { className?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<NotificationCategory>("all");
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => n.unread).length;
  const countOf = (c: NotificationItem["category"]) =>
    notifications.filter((n) => n.category === c).length;

  const tabs: { key: NotificationCategory; label: string; count: number }[] = [
    { key: "all", label: "All", count: unreadCount },
    { key: "travel", label: "Travel", count: countOf("travel") },
    { key: "approvals", label: "Approvals", count: countOf("approvals") },
    { key: "policy", label: "Policy", count: countOf("policy") },
    { key: "system", label: "System", count: countOf("system") },
  ];

  const filteredNotifications =
    activeTab === "all" ? notifications : notifications.filter((n) => n.category === activeTab);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleItemClick = (item: NotificationItem) => {
    setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n)));
    setIsOpen(false);
    if (item.link) navigate({ to: item.link as any });
  };

  return (
    <div className={cn("relative inline-block text-left", className)} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "relative flex size-10 cursor-pointer items-center justify-center rounded-full border transition-colors",
          isOpen ? "border-brand bg-brand text-white" : "border-border bg-card text-ink hover:border-ink/40",
        )}
        aria-label={`${unreadCount} Unread notifications`}
        aria-expanded={isOpen}
      >
        <Bell className="size-[17px]" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex size-[18px] items-center justify-center rounded-full bg-lime-400 text-[10px] font-extrabold text-ink ring-2 ring-canvas animate-in zoom-in-75 duration-200">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute top-full right-[-96px] z-50 mt-3 w-[min(92vw,440px)] origin-top-right overflow-hidden rounded-[16px] border border-border bg-card shadow-float animate-in fade-in zoom-in-95 duration-150 sm:right-0">
          <div className="flex items-end justify-between bg-brand px-5 pt-5 pb-4 text-white">
            <div>
              <p className="eyebrow text-[10px] text-white/45">Inbox</p>
              <h3 className="font-display text-[24px] leading-none">Notifications</h3>
            </div>
            <button
              onClick={markAllAsRead}
              className="flex cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-lime-400 hover:text-ink"
            >
              <Check className="size-3.5" /> Mark all as read
            </button>
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-divider px-4 py-3">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={cn(
                  "cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
                  activeTab === t.key
                    ? "bg-lime-400 text-ink"
                    : "bg-surface text-secondary-foreground hover:bg-muted hover:text-ink",
                )}
              >
                {t.label} ({t.count})
              </button>
            ))}
          </div>

          <div className="no-scrollbar max-h-[360px] overflow-y-auto p-2">
            {filteredNotifications.length === 0 ? (
              <div className="py-10 text-center text-[13.5px] text-secondary-foreground">
                No notifications in this category.
              </div>
            ) : (
              filteredNotifications.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleItemClick(item)}
                    className="group flex cursor-pointer items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-surface"
                  >
                    <div
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-2xl",
                        item.iconBg,
                        item.iconColor,
                      )}
                    >
                      <ItemIcon className={cn("size-[18px]", item.id === "notif-2" && "-rotate-45")} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-[14px] leading-snug font-bold text-ink">{item.title}</h4>
                        {item.unread && <span className="size-2 rounded-full bg-lime-500 ring-2 ring-lime-100" />}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-secondary-foreground">
                        {item.message}
                      </p>
                      <span className="mt-1 block text-[11px] font-medium text-muted-foreground">
                        {item.time}
                      </span>
                    </div>
                    <ChevronRight className="mt-3 size-4 shrink-0 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:text-ink" />
                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-divider p-3">
            <Link
              to="/notifications"
              onClick={() => setIsOpen(false)}
              className="group flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand text-[13.5px] font-semibold text-white transition-colors hover:bg-brand-2"
            >
              <span>View All Notifications</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
