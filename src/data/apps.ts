export type AppStatus = "live" | "in-development" | "coming-soon";

export type AppFeature = {
  title: string;
  text: string;
};

export type AppItem = {
  slug: string;
  name: string;
  tagline: string; // one line
  description: string; // 2-4 sentences
  status: AppStatus;
  playStoreUrl: string | null;
  icon: string; // path to icon
  screenshots: string[]; // can be empty
  category: string;
  features: AppFeature[]; // 3-6 items
  platform: "Android";
  privacyUrl: string; // full URL, always https://privacy.udvranto.com/<slug>
};

export const APPS_SITE_URL = "https://udvranto.com";
export const PRIVACY_BASE_URL = "https://privacy.udvranto.com";

export const APPS: AppItem[] = [
  {
    slug: "4k-aesthetic-walls",
    name: "4K Aesthetic Walls",
    tagline: "Free high-quality 4K aesthetic wallpapers for Android.",
    description:
      "4K Aesthetic Walls is a free Android wallpaper app built by UDVRANTO, featuring high-quality 4K aesthetic wallpapers. Personalize your home screen and lock screen with crisp artwork crafted for modern Android displays.",
    status: "live",
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.aistudio.aestheticwalls.vpxkqm",
    icon: "/assets/aistudio/4k-aesthetic-walls-logo.jpg",
    screenshots: [],
    category: "Personalization",
    features: [
      {
        title: "Curated 4K wallpapers",
        text: "Explore Ultra HD 4K and AMOLED aesthetic wallpapers in All and Premium collections.",
      },
      {
        title: "Full-screen preview and one-tap apply",
        text: "Preview wallpapers and apply them to the home screen, lock screen, or both.",
      },
      {
        title: "Offline favorites",
        text: "Save favorite wallpapers for offline access.",
      },
    ],
    platform: "Android",
    privacyUrl: `${PRIVACY_BASE_URL}/4k-aesthetic-walls`,
  },
  {
    slug: "syncmusic",
    name: "SyncMusic",
    tagline: "Sync music across phones like one big speaker.",
    description:
      "SyncMusic is an Android app that syncs music playback across multiple phones so they play together like one big speaker. One phone hosts a room, and others join quickly by scanning a QR code or entering a 6-digit code. It works over local Wi-Fi or a hotspot with no account or sign-up needed.",
    status: "in-development",
    playStoreUrl: null,
    icon: "/assets/aistudio/syncmusic_logo_7deeee66.png",
    screenshots: [],
    category: "Music & Audio",
    features: [
      {
        title: "Synced multi-phone playback",
        text: "Plays music in sync across multiple Android phones at once so your group sounds like one big speaker.",
      },
      {
        title: "Simple host room",
        text: "One phone hosts the session and keeps playback coordinated for everyone connected.",
      },
      {
        title: "Join by QR or 6-digit code",
        text: "Other phones join the room in seconds by scanning a QR code or typing a 6-digit code.",
      },
      {
        title: "Local Wi-Fi or hotspot, no sign-up",
        text: "Works over local Wi-Fi or a mobile hotspot with no account creation or sign-up required.",
      },
    ],
    platform: "Android",
    privacyUrl: `${PRIVACY_BASE_URL}/syncmusic`,
  },
  {
    slug: "ovvas",
    name: "Ovvas",
    tagline: "TODO: confirm",
    description: "TODO: confirm",
    status: "in-development",
    playStoreUrl: null,
    icon: "TODO: confirm",
    screenshots: [],
    category: "TODO: confirm",
    features: [
      {
        title: "TODO: confirm",
        text: "TODO: confirm",
      },
      {
        title: "TODO: confirm",
        text: "TODO: confirm",
      },
      {
        title: "TODO: confirm",
        text: "TODO: confirm",
      },
    ],
    platform: "Android",
    privacyUrl: `${PRIVACY_BASE_URL}/ovvas`,
  },
  {
    slug: "diu-360",
    name: "DIU-360",
    tagline: "TODO: confirm",
    description: "TODO: confirm",
    status: "in-development",
    playStoreUrl: null,
    icon: "TODO: confirm",
    screenshots: [],
    category: "TODO: confirm",
    features: [
      {
        title: "TODO: confirm",
        text: "TODO: confirm",
      },
      {
        title: "TODO: confirm",
        text: "TODO: confirm",
      },
      {
        title: "TODO: confirm",
        text: "TODO: confirm",
      },
    ],
    platform: "Android",
    privacyUrl: `${PRIVACY_BASE_URL}/diu-360`,
  },
];

export function getAppBySlug(slug: string): AppItem | undefined {
  return APPS.find((app) => app.slug === slug);
}

export function isTodoValue(value: string | null | undefined): boolean {
  if (!value) return false;
  return /\btodo\b/i.test(value);
}

export function hasValidPlayStoreUrl(app: AppItem): boolean {
  if (app.status !== "live" || !app.playStoreUrl || isTodoValue(app.playStoreUrl)) return false;
  try {
    const url = new URL(app.playStoreUrl);
    return url.origin === "https://play.google.com" &&
      !url.username && !url.password &&
      url.pathname === "/store/apps/details" &&
      /^[a-zA-Z][\w]*(?:\.[a-zA-Z][\w]*)+$/.test(url.searchParams.get("id") ?? "");
  } catch {
    return false;
  }
}

export function hasValidIcon(app: AppItem): boolean {
  return (
    typeof app.icon === "string" &&
    app.icon.length > 0 &&
    !isTodoValue(app.icon) &&
    /^\/(?:[\w.-]+\/)*[\w.-]+$/.test(app.icon) &&
    !app.icon.split("/").some((segment) => segment === "." || segment === "..")
  );
}

export function getStatusLabel(status: AppStatus): string {
  switch (status) {
    case "live":
      return "Live";
    case "in-development":
      return "In development";
    case "coming-soon":
      return "Coming soon";
  }
}
