import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const TONES = {
  success: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  error: "bg-red-50 text-red-600 ring-red-100",
  info: "bg-indigo-50 text-primary ring-indigo-100",
} as const;

/** Big icon + title + text, used for success / failure states on auth pages. */
export function StatusCard({
  icon: Icon,
  tone = "info",
  title,
  children,
  actions,
  spin = false,
}: {
  icon: LucideIcon;
  tone?: keyof typeof TONES;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  spin?: boolean;
}) {
  return (
    <div className="text-center animate-in fade-in-0 zoom-in-95 duration-300" role="status" aria-live="polite">
      <div className={cn("mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl ring-8", TONES[tone])}>
        <Icon className={cn("size-7", spin && "animate-spin")} aria-hidden="true" />
      </div>
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {children && <div className="mt-2 text-sm text-pretty text-muted-foreground">{children}</div>}
      {actions && <div className="mt-7 flex flex-col gap-2.5">{actions}</div>}
    </div>
  );
}
