import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-[0_4px_12px_-2px_rgb(99_102_241/0.5)]",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-[60%]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 17.5a4 4 0 0 1-.6-7.96A5.5 5.5 0 0 1 17.2 9a3.75 3.75 0 0 1 .3 7.5" />
        <path d="M12 19v-7m0 0-2.5 2.5M12 12l2.5 2.5" />
      </svg>
    </span>
  );
}

export function Logo({ to = "/", className, compact = false }: { to?: string; className?: string; compact?: boolean }) {
  return (
    <Link
      to={to}
      className={cn("inline-flex items-center gap-2.5 rounded-lg focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none", className)}
      aria-label="FileFlow home"
    >
      <LogoMark />
      {!compact && <span className="text-[17px] font-semibold tracking-tight text-foreground">FileFlow</span>}
    </Link>
  );
}
