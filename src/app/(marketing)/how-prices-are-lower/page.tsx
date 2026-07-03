import { MessageCircle, Gift, Mail, Rocket, LifeBuoy, Sparkles, Globe, Ticket, CheckCircle2 } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/marketing/layout/site-chrome";
import { Metadata } from "next";
import { getMarketingConfig } from "@/lib/marketing-data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "How Prices Are Lower & How Activation Works — SpendSmart Subscriptions",
  description: "Learn how we secure premium subscriptions at discounted prices and how our simple email/voucher-based activation process works.",
  openGraph: {
    title: "Pricing Transparency & Activations — SpendSmart Subscriptions",
    description: "Learn about regional arbitrage, promotional campaigns, and our 3-step activation process.",
  },
};

const POINT_ICONS = [Ticket, Globe, CheckCircle2];
const POINT_COLORS = [
  "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
  "text-blue-500 bg-blue-500/10 border-blue-500/20",
  "text-amber-500 bg-amber-500/10 border-amber-500/20"
];

const STEP_ICONS = [Gift, Mail, Rocket];
const STEP_STYLES = [
  {
    color: "hover:border-purple-500/30 hover:shadow-purple-500/5",
    iconColor: "text-purple-500 bg-purple-500/10 border-purple-500/20",
    gradient: "from-purple-500 to-pink-500",
  },
  {
    color: "hover:border-blue-500/30 hover:shadow-blue-500/5",
    iconColor: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    gradient: "from-blue-500 to-indigo-500",
  },
  {
    color: "hover:border-emerald-500/30 hover:shadow-emerald-500/5",
    iconColor: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    gradient: "from-emerald-500 to-teal-500",
  },
];

export default async function HowPricesAreLowerPage() {
  const marketingConfig = await getMarketingConfig();
  const config = marketingConfig.howPricesAreLower;
  const contact = marketingConfig.contact;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        {/* SECTION 1: HOW OUR PRICES ARE LOWER */}
        <section className="relative overflow-hidden mx-auto max-w-7xl px-4 py-12 sm:py-16 sm:px-6 lg:px-8">
          {/* Background Glows */}
          <div className="absolute -right-32 top-10 h-96 w-96 rounded-full bg-primary/10 blur-3xl opacity-40 pointer-events-none" />
          <div className="absolute -left-32 bottom-10 h-96 w-96 rounded-full bg-emerald-500/5 blur-3xl opacity-30 pointer-events-none" />

          <div className="text-center max-w-3xl mx-auto mb-12 relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-primary backdrop-blur mb-5">
              <Sparkles className="h-3.5 w-3.5" /> {config.heroSubtitle}
            </span>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl leading-tight">
              {config.heroTitle}
            </h1>
            <p className="mx-auto mt-5 text-base text-muted-foreground sm:text-lg">
              {config.heroDesc}
            </p>
          </div>
 
          <div className="overflow-hidden rounded-3xl border border-border/40 bg-card/25 backdrop-blur-md p-5 sm:p-12 shadow-xl shadow-primary/5 relative z-10">
            <div className="grid gap-8 lg:gap-12 lg:grid-cols-12 lg:items-center">
              {/* Left side description */}
              <div className="lg:col-span-6 space-y-4 sm:space-y-6">
                <h3 className="font-display text-xl font-bold text-foreground sm:text-2xl">
                  Passing the savings directly to you.
                </h3>
                <p className="text-muted-foreground leading-relaxed text-sm sm:text-base whitespace-pre-wrap">
                  {config.mainDesc1}
                </p>
                <p className="text-muted-foreground leading-relaxed text-sm sm:text-base whitespace-pre-wrap">
                  {config.mainDesc2}
                </p>
              </div>
 
              {/* Right side checkmarks */}
              <div className="lg:col-span-6 space-y-4 sm:space-y-5">
                {config.points.map((p, idx) => {
                  const Icon = POINT_ICONS[idx % POINT_ICONS.length];
                  const color = POINT_COLORS[idx % POINT_COLORS.length];
                  return (
                    <div
                      key={p.title}
                      className="flex gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl border border-border/30 bg-card/40 backdrop-blur-sm transition-all duration-300 hover:border-primary/10 hover:bg-card/70"
                    >
                      <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-display text-base font-bold text-foreground">{p.title}</h4>
                        <p className="mt-1 text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{p.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
 
        {/* SECTION 2: HOW ACTIVATIONS WORK */}
        <section className="border-t border-border bg-secondary/20 py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-primary backdrop-blur mb-5">
                <Sparkles className="h-3.5 w-3.5" /> {config.activationHeroSubtitle}
              </span>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl leading-tight">
                {config.activationHeroTitle}
              </h2>
              <p className="mx-auto mt-5 text-base text-muted-foreground sm:text-lg">
                {config.activationHeroDesc}
              </p>
            </div>

            <div className="mt-8 sm:mt-12 grid gap-6 md:grid-cols-3">
              {config.steps.map((s, i) => {
                const Icon = STEP_ICONS[i % STEP_ICONS.length];
                const styles = STEP_STYLES[i % STEP_STYLES.length];
                return (
                <div 
                  key={s.title} 
                  className={`group relative overflow-hidden rounded-3xl border border-border/80 bg-gradient-to-br from-card to-card/50 p-5 sm:p-6 shadow-elegant transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl ${styles.color} flex flex-col justify-between`}
                >
                  {/* Subtle top indicator bar on hover */}
                  <div className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${styles.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />
                  
                  <div className="relative">
                    <div className="flex items-center gap-3">
                      <div className={`grid h-11 w-11 place-items-center rounded-2xl border ${styles.iconColor} shadow-sm transition-all duration-300 group-hover:scale-110`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className={`text-xs font-bold tracking-wider bg-gradient-to-r ${styles.gradient} bg-clip-text text-transparent`}>
                        STEP {String(i + 1).padStart(2, "0")}
                      </div>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{s.title}</h3>
                    <div className="mt-2.5 space-y-2 text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                      <p>{s.desc}</p>
                    </div>
                  </div>
                </div>
              )})}
            </div>

            {/* NEED HELP CTA CARD */}
            <div className="mt-8 sm:mt-10 group relative overflow-hidden rounded-3xl border border-primary/20 bg-card p-5 sm:p-6 shadow-elegant transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-brand/20">
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-brand to-gold opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="relative flex flex-col sm:flex-row items-start gap-4 w-full">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-brand/20 bg-brand/10 text-brand transition-all duration-300 group-hover:scale-105">
                  <LifeBuoy className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-lg font-semibold text-foreground">Need Help with Activation?</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    If you face any issues during the activation process, our support team will be available to guide and assist you at every step and ensure a smooth experience.
                  </p>
                </div>
                <a
                  href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent("Hi, I'm looking for a subscription from your website. Could you please help me?")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/95 transition-all self-start sm:self-center text-center"
                >
                  <MessageCircle className="h-4 w-4" /> Chat with our team
                </a>
              </div>
            </div>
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
