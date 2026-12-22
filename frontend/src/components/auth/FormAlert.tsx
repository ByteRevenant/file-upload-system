import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const STYLES = {
  error: { icon: AlertCircle, cls: "border-red-200 bg-red-50 text-red-800" },
  success: { icon: CheckCircle2, cls: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  info: { icon: Info, cls: "border-indigo-200 bg-indigo-50 text-indigo-800" },
} as const;

export function FormAlert({ variant = "error", children }: { variant?: keyof typeof STYLES; children: ReactNode }) {
  const { icon: Icon, cls } = STYLES[variant];
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn("flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm animate-in fade-in-0 slide-in-from-top-1", cls)}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
