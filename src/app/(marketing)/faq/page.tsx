import { SiteHeader, SiteFooter } from "@/components/marketing/layout/site-chrome";
import { FaqItem } from "@/components/marketing/home/faq-item";
import { Metadata } from "next";
import { getMarketingConfig } from "@/lib/marketing-data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Frequently Asked Questions — SpendSmart Subscriptions",
  description: "Read our FAQs to learn about activation, renewals, safety, and legitimacy of our premium subscriptions.",
  openGraph: {
    title: "FAQs — SpendSmart Subscriptions",
    description: "Get answers to common questions about activations, renewals, and refunds.",
  },
};

export default async function FaqPage() {
  const marketingConfig = await getMarketingConfig();
  const config = marketingConfig.faq;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-border bg-gradient-hero py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {config.heroTitle}
            </h1>
            <p className="mt-5 max-w-2xl mx-auto text-base text-muted-foreground sm:text-lg">
              {config.heroSubtitle}
            </p>
          </div>
        </section>

        {/* QUESTIONS GRID/ACCORDION */}
        <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="space-y-3">
            {config.faqs.map((f, i: number) => (
              <FaqItem key={i} q={f.q} a={f.a} />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter 
        footerConfig={marketingConfig.footer}
        contactConfig={marketingConfig.contact}
      />
    </div>
  );
}
