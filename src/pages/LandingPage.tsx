import { useState } from "react";
import { AlertFeature } from "@/components/landing/alerts/AlertFeature";
import { ClosingScene } from "@/components/landing/ClosingScene";
import { DemoCheck } from "@/components/landing/DemoCheck";
import { DeveloperSection } from "@/components/landing/DeveloperSection";
import { FactsRow } from "@/components/landing/facts/FactsRow";
import { GatewayFeature } from "@/components/landing/gateway/GatewayFeature";
import { Hero } from "@/components/landing/hero/Hero";
import { LandingFooter } from "@/components/landing/footer/LandingFooter";
import { LandingHeader } from "@/components/landing/LandingHeader";
import "@/components/landing/landing.css";
import { PricingTable } from "@/components/landing/PricingTable";
import { ProductFeature } from "@/components/landing/product/ProductFeature";
import { StatusCompare } from "@/components/landing/StatusCompare";
import { hasActiveSession } from "@/lib/session";
import { LandingTheme } from "@/theme/LandingTheme";

export function LandingPage() {
  const [isSignedIn] = useState(hasActiveSession);

  return (
    <LandingTheme>
      <div data-page="landing" className="min-h-dvh bg-canvas font-sans text-ink">
        <title>Uptrail · Uptime and LLM monitoring</title>
        <meta
          name="description"
          content="Uptrail watches your sites, APIs and LLM calls from three regions, alerts the right person, and gives every project a free public status page."
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-md focus:bg-card focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <LandingHeader isSignedIn={isSignedIn} />

        <main id="main">
          <Hero isSignedIn={isSignedIn} />
          <FactsRow />
          <AlertFeature />
          <GatewayFeature />
          <ProductFeature />
          <StatusCompare />
          <DemoCheck />
          <DeveloperSection />
          <PricingTable isSignedIn={isSignedIn} />
          <ClosingScene isSignedIn={isSignedIn} />
        </main>

        <LandingFooter isSignedIn={isSignedIn} />
      </div>
    </LandingTheme>
  );
}
