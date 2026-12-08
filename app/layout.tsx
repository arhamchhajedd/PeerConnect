import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactElement } from "react";

import { getSiteUrl } from "@/lib/env";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PeerConnect | Campus Only Peer Skill Swapping",
    template: "%s | PeerConnect",
  },
  description:
    "PeerConnect is a free, campus only platform where students trade skills with each other. Teach what you are strong at and learn what you need help with.",
  applicationName: "PeerConnect",
  keywords: [
    "peer learning",
    "campus skill swap",
    "student tutoring exchange",
    "free peer tutoring",
    "college skill trading",
    "PeerConnect",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "PeerConnect",
    title: "PeerConnect | Teach What You Know, Learn What You Need",
    description:
      "A free, campus-only platform that matches students with complementary skills so they can help each other without paid tutors.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PeerConnect | Campus-Only Peer Skill Swapping",
    description:
      "Match with students on your campus to trade skills for free. Teach what you're good at and learn what you struggle with.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">): ReactElement {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-background text-foreground"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:border-2 focus:border-ink focus:bg-cream focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-ink"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
