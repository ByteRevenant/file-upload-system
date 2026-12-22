import { LogoMark } from "@/components/common/Logo";

export function FullPageLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background" role="status" aria-live="polite">
      <LogoMark className="size-11 animate-pulse" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
