import { getStatusLabel, type AppStatus } from "@/data/apps";
import { cn } from "@/lib/utils";

type AppStatusBadgeProps = {
  status: AppStatus;
  variant?: "light" | "dark";
  className?: string;
};

const lightStyles: Record<AppStatus, { pill: string; dot: string }> = {
  live: {
    pill: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dot: "bg-emerald-500",
  },
  "coming-soon": {
    pill: "border-cyan-200 bg-cyan-50 text-cyan-800",
    dot: "bg-cyan-500",
  },
  "in-development": {
    pill: "border-amber-200 bg-amber-50 text-amber-900",
    dot: "bg-amber-500",
  },
};

const darkStyles: Record<AppStatus, { pill: string; dot: string }> = {
  live: {
    pill: "border-emerald-400/30 bg-emerald-500/15 text-emerald-200",
    dot: "bg-emerald-400",
  },
  "coming-soon": {
    pill: "border-cyan-400/30 bg-cyan-500/15 text-cyan-200",
    dot: "bg-cyan-400",
  },
  "in-development": {
    pill: "border-amber-400/30 bg-amber-500/15 text-amber-200",
    dot: "bg-amber-400",
  },
};

export function AppStatusBadge({
  status,
  variant = "light",
  className,
}: AppStatusBadgeProps) {
  const styles = variant === "dark" ? darkStyles[status] : lightStyles[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles.pill,
        className
      )}
    >
      <span
        className={cn("h-1.5 w-1.5 rounded-full shrink-0", styles.dot)}
        aria-hidden="true"
      />
      {getStatusLabel(status)}
    </span>
  );
}
