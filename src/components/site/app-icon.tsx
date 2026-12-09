import Image from "next/image";
import { Smartphone } from "lucide-react";

import { hasValidIcon, type AppItem } from "@/data/apps";
import { cn } from "@/lib/utils";

type AppIconProps = {
  app: AppItem;
  size?: "sm" | "md" | "lg";
  priority?: boolean;
  className?: string;
};

const sizeConfig = {
  sm: {
    px: 56,
    box: "h-14 w-14 rounded-2xl",
    glyph: "h-6 w-6",
  },
  md: {
    px: 64,
    box: "h-16 w-16 rounded-2xl",
    glyph: "h-7 w-7",
  },
  lg: {
    px: 112,
    box: "h-24 w-24 sm:h-28 sm:w-28 rounded-3xl",
    glyph: "h-10 w-10",
  },
} as const;

export function AppIcon({
  app,
  size = "md",
  priority = false,
  className,
}: AppIconProps) {
  const cfg = sizeConfig[size];

  if (!hasValidIcon(app)) {
    return (
      <div
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center bg-[#0b0f19] text-brand-teal ring-1 ring-white/15 shadow-sm",
          cfg.box,
          className
        )}
        aria-label={`${app.name} icon placeholder`}
      >
        <Smartphone className={cfg.glyph} aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden bg-[#0b0f19] ring-1 ring-slate-200/80 shadow-sm",
        cfg.box,
        className
      )}
    >
      <Image
        src={app.icon}
        alt={`${app.name} app icon`}
        width={cfg.px}
        height={cfg.px}
        sizes={`${cfg.px}px`}
        priority={priority}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover"
      />
    </div>
  );
}
