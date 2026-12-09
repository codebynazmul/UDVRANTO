import type { Metadata } from "next";
import { Inter, Space_Grotesk, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import ChatWidget from "@/components/site/ChatWidget";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = "https://udvranto.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "UDVRANTO — Crazy enough to build the impossible",
    template: "%s · UDVRANTO",
  },
  description:
    "UDVRANTO is a product-engineering studio crazy enough to build the impossible — we design, build and scale modern web, mobile, AI and cloud applications for ambitious teams.",
  keywords: [
    "UDVRANTO",
    "software development company",
    "IT farm",
    "web app development",
    "mobile app development",
    "AI engineering",
    "cloud solutions",
    "DevOps services",
    "UI/UX design",
    "Bangladesh software company",
    "Vercel partner",
    "build the impossible",
  ],
  authors: [{ name: "UDVRANTO" }],
  creator: "UDVRANTO",
  publisher: "UDVRANTO",
  icons: {
    icon: "/logos/udvranto-logo-square.png",
    apple: "/logos/udvranto-logo-square.png",
  },
  openGraph: {
    title: "UDVRANTO — Crazy enough to build the impossible",
    description:
      "We design, build and scale modern web, mobile, AI and cloud applications for ambitious teams who refuse to settle for the possible.",
    url: SITE_URL,
    siteName: "UDVRANTO",
    type: "website",
    images: [
      {
        url: "/logos/udvranto-logo-square.png",
        width: 1254,
        height: 1254,
        alt: "UDVRANTO — Crazy enough to build the impossible",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "UDVRANTO — Crazy enough to build the impossible",
    description:
      "We design, build and scale modern web, mobile, AI and cloud applications for ambitious teams who refuse to settle for the possible.",
    images: ["/logos/udvranto-logo-square.png"],
  },
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
        <ChatWidget />
      </body>
    </html>
  );
}