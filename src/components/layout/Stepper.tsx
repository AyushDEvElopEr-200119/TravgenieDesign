import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stepper({ steps, current = 1 }: { steps: string[]; current?: number }) {
  return (
    <ol className="no-scrollbar flex items-center gap-2 overflow-x-auto rounded-full border border-border bg-card p-1.5">
      {steps.map((label, i) => {
        const n = i + 1;
        const active = n === current;
        const done = n < current;
        return (
          <li
            key={label}
            className={cn(
              "flex h-10 shrink-0 items-center gap-2.5 rounded-full pr-4 pl-1.5 text-[13.5px] font-semibold transition-colors sm:flex-1",
              active ? "bg-ink text-white" : "text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full text-[12px] font-bold",
                active && "bg-lime-400 text-ink",
                done && "bg-ink text-lime-400",
                !active && !done && "bg-muted text-secondary-foreground",
              )}
            >
              {done ? <Check className="size-3.5" strokeWidth={3} /> : String(n).padStart(2, "0")}
            </span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}
