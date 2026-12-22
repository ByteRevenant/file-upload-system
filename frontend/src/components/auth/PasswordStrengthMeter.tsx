import { cn } from "@/lib/utils";
import { getPasswordStrength } from "@/utils/password";

const BAR_COLORS = ["", "bg-red-500", "bg-amber-500", "bg-lime-500", "bg-emerald-500"];
const TEXT_COLORS = ["", "text-red-600", "text-amber-600", "text-lime-700", "text-emerald-600"];

export function PasswordStrengthMeter({ password }: { password: string }) {
  const { score, label } = getPasswordStrength(password);
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={cn("h-1 flex-1 rounded-full bg-muted transition-colors duration-300", i <= score && BAR_COLORS[score])}
          />
        ))}
      </div>
      <p className="mt-1.5 flex justify-between text-xs text-muted-foreground">
        <span>Use 10+ characters with a mix of letters, numbers & symbols.</span>
        {label && <span className={cn("ml-2 shrink-0 font-medium", TEXT_COLORS[score])}>{label}</span>}
      </p>
    </div>
  );
}
