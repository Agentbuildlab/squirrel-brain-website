import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import FadeIn from "@/components/FadeIn";
import CtaButton from "@/components/CtaButton";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Squirrel Brain is free to download on the App Store. Optional Squirrel Brain Plus is $14.99/month with a 1-week free trial for new subscribers.",
  alternates: { canonical: "/pricing" },
};

// Live App Store pricing (verified 2026-12-03 iTunes lookup + listing text):
// free to download; optional Plus is $14.99/month with a 1-week trial.
export default function PricingPage() {
  return (
    <>
      <Nav />
      <main id="main-content">
        <section
          className="pt-28 pb-20 text-center"
          aria-labelledby="pricing-heading"
          style={{ background: "linear-gradient(160deg, #FFF0E6 0%, #faf7f2 60%)" }}
        >
          <div className="max-w-2xl mx-auto px-4 sm:px-6">
            <FadeIn immediate>
              <h1
                id="pricing-heading"
                className="font-display text-5xl sm:text-6xl font-extrabold text-ink mb-5"
              >
                Pricing
              </h1>
            </FadeIn>
            <FadeIn immediate delay={0.08}>
              <p className="text-xl text-muted mb-4">
                Squirrel Brain is free to download on the App Store.
              </p>
            </FadeIn>
            <FadeIn immediate delay={0.14}>
              <p className="text-base text-muted mb-10">
                Optional Squirrel Brain Plus is $14.99/month, with a 1-week free
                trial for new subscribers. Apple bills and renews the subscription
                unless you cancel at least 24 hours before the period ends. Manage
                or cancel anytime in Settings &gt; Apple ID &gt; Subscriptions.
              </p>
            </FadeIn>
            <FadeIn immediate delay={0.2}>
              <CtaButton size="lg" />
            </FadeIn>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
