/*
 * landing.page.tsx
 * What it does: assembles the Quanta landing page from its sections, in order. Dark and cream bands alternate:
 * hero, problem, cost, solution (cream), result (cream), trades, privacy (cream), founder, early access, footer.
 * What it's for: the public front page visitors see before they register or log in.
 */

import { useEffect } from "react";
import Nav from "@/modules/landing/components/Nav";
import Hero from "@/modules/landing/components/Hero";
import ProblemSection from "@/modules/landing/components/ProblemSection";
import PhotoBand from "@/modules/landing/components/PhotoBand";
import HowItWorks from "@/modules/landing/components/HowItWorks";
import SiteConditions from "@/modules/landing/components/SiteConditions";
import TradesSection from "@/modules/landing/components/TradeSections";
import PrivacySection from "@/modules/landing/components/PrivacySection";
import FounderSection from "@/modules/landing/components/FounderSections";
import CTASection from "@/modules/landing/components/CTASection";
import Footer from "@/modules/landing/components/Footer";

export default function LandingPage() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    root.style.scrollBehavior = "smooth";
    let target = window.scrollY;
    let frame = 0;
    let gliding = false;

    const glide = () => {
      const diff = target - window.scrollY;
      if (Math.abs(diff) < 1) {
        window.scrollTo({ top: target, behavior: "instant" });
        gliding = false;
        return;
      }
      const step = diff * 0.07;
      window.scrollTo({ top: window.scrollY + Math.sign(diff) * Math.max(1, Math.abs(step)), behavior: "instant" });
      frame = requestAnimationFrame(glide);
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      event.preventDefault();
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      target = Math.min(Math.max(target + delta * 0.6, 0), root.scrollHeight - window.innerHeight);
      if (!gliding) {
        gliding = true;
        frame = requestAnimationFrame(glide);
      }
    };

    const onScroll = () => {
      if (!gliding) target = window.scrollY;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      root.style.scrollBehavior = "";
    };
  }, []);

  return (
    <main id="top" className="min-h-screen bg-[#151515] font-body text-[#f2efe6]">
      <Nav />
      <Hero />
      <ProblemSection />
      <PhotoBand />
      <HowItWorks />
      <SiteConditions />
      <TradesSection />
      <PrivacySection />
      <FounderSection />
      <CTASection />
      <Footer />
    </main>
  );
}
