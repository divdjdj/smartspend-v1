import { SiteHeader, SiteFooter } from "@/components/marketing/layout/site-chrome";
import { Metadata } from "next";
import { getMarketingConfig } from "@/lib/marketing-data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Privacy Policy — SpendSmart Subscriptions",
  description: "Privacy Policy for SpendSmart Subscriptions. How we collect, use and protect your information.",
};

export default async function PrivacyPage() {
  const marketingConfig = await getMarketingConfig();
  const config = marketingConfig.privacy;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <section className="border-b border-border bg-gradient-soft">
          <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
            <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Privacy <span className="text-gradient">Policy</span>
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">Last Updated: {config.lastUpdated}</p>
          </div>
        </section>

        <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="prose-content space-y-8 text-[15px] leading-relaxed text-foreground">
            <p className="text-muted-foreground">
              At <strong className="text-foreground">SpendSmart Subscriptions</strong>, we respect your privacy
              and are committed to protecting the information you share with us.
            </p>

            {config.sections.map((section, idx) => (
              <Section key={idx} title={section.title}>
                <div className="whitespace-pre-wrap">{section.content}</div>
              </Section>
            ))}
          </div>
        </article>
      </main>
      <SiteFooter 
        footerConfig={marketingConfig.footer}
        contactConfig={marketingConfig.contact}
      />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-xl font-bold tracking-tight">{title}</h2>
      <div className="mt-3 space-y-3 text-foreground/90">
        {children}
      </div>
    </section>
  );
}
