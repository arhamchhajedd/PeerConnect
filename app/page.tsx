/**
 * Public PeerConnect landing page (`/`).
 */

import type { ReactElement } from "react";

import { CtaSection } from "@/components/landing/cta-section";
import { FaqSection } from "@/components/landing/faq-section";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { buildLandingStructuredData } from "@/components/landing/landing-data";
import { SafetySection } from "@/components/landing/safety-section";
import { SubjectsSection } from "@/components/landing/subjects-section";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getSiteUrl } from "@/lib/env";

/**
 * Renders the public PeerConnect homepage with Schema.org JSON-LD structured data.
 */
export default function HomePage(): ReactElement {
  const structuredData = buildLandingStructuredData(getSiteUrl());

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <Navbar />

      <main id="main-content" className="flex-1">
        <HeroSection />
        <SubjectsSection />
        <HowItWorksSection />
        <SafetySection />
        <FaqSection />
        <CtaSection />
      </main>

      <Footer />
    </div>
  );
}
