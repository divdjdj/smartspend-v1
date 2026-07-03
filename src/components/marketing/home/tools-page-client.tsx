"use client";
 
import { useMemo, useState } from "react";
import { Search, ArrowRight, Sparkles } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/marketing/layout/site-chrome";
import { LOGOS } from "@/data/logo-map";
import { Button } from "@/components/ui/button";
import Image, { StaticImageData } from "next/image";
import type { IMarketingConfig } from "@/features/shared/model/marketing-config";
import type { ProductDoc } from "@/components/admin/website/product-library-tab";

const CATEGORIES = ["All", "Professional", "AI", "Developer", "Creative", "Business/Operations", "OTT", "Credits"] as const;
type Category = (typeof CATEGORIES)[number];

const CATEGORY_LABELS: Record<Category, string> = {
  All: "All",
  Professional: "Professional Tools",
  AI: "AI Assistants",
  Developer: "Developer Tools",
  Creative: "Design & Creative Tools",
  "Business/Operations": "Business & Operations",
  OTT: "OTT Platforms",
  Credits: "Platform Credits",
};

interface ToolsPageClientProps {
  products: ProductDoc[];
  config: IMarketingConfig['tools'];
  contact: IMarketingConfig['contact'];
  footer: IMarketingConfig['footer'];
}
 


 
export function ToolsPageClient({ products, config, contact, footer }: ToolsPageClientProps) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<Category>("All");
 
  const filtered = useMemo(() => {
    return products.filter((t) => {
      const matchesCat = cat === "All" || t.category === cat;
      const matchesQ = !query || t.name.toLowerCase().includes(query.toLowerCase());
      return matchesCat && matchesQ;
    });
  }, [query, cat, products]);
 
  const grouped = useMemo(() => {
    const groups: Record<Category, ProductDoc[]> = {
      All: [],
      Professional: [],
      AI: [],
      Developer: [],
      Creative: [],
      "Business/Operations": [],
      OTT: [],
      Credits: [],
    };
 
    filtered.forEach((t) => {
      if (t.category in groups) {
        groups[t.category as Category].push(t);
      }
    });
 
    const orderedCategories = CATEGORIES.filter((c) => c !== "All");
    return orderedCategories
      .map((c) => ({
        category: c,
        tools: groups[c] || [],
      }))
      .filter((g) => g.tools.length > 0);
  }, [filtered]);
 
  return (
    <div className="flex min-h-screen flex-col bg-background relative">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border bg-secondary/10 py-16 sm:py-20">
          {/* Background Glow */}
          <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-primary/5 blur-3xl opacity-40 pointer-events-none" />
          
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-primary backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> {config.heroSubtitle}
            </span>
            <h1 className="mt-5 font-display text-lg font-extrabold tracking-tight bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent sm:text-xl lg:text-2xl max-w-xl leading-tight">
              {config.heroTitle}
            </h1>
 
            {/* search */}
            <div className="relative mt-8 max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search subscriptions by name…"
                className="h-12 w-full rounded-2xl border border-border/80 bg-card pl-11 pr-4 text-sm shadow-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
 
            <div className="mt-6">
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <Button
                    key={c}
                    onClick={() => setCat(c)}
                    type="button"
                    className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                      cat === c
                        ? "border-transparent bg-primary text-primary-foreground shadow-sm"
                        : "border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                    }`}
                  >
                    {CATEGORY_LABELS[c]}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </section>
 
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <p className="py-20 text-center text-muted-foreground">No subscriptions match your search.</p>
          ) : (
            <div className="space-y-16">
              {grouped.map(({ category, tools }) => (
                <div key={category} className="space-y-6">
                  {/* Category Title & Divider */}
                  <div className="flex items-center gap-4">
                    <h3 className="font-display text-base font-bold tracking-tight text-foreground sm:text-lg">
                      {CATEGORY_LABELS[category]}
                    </h3>
                    <div className="h-px flex-1 bg-gradient-to-r from-border via-border/50 to-transparent" />
                  </div>
 
                  {/* Category Grid */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
                    {tools.map((t) => (
                      <ToolTile
                        key={`${t.name}-${t.category}`}
                        tool={t}
                        whatsappNumber={contact.whatsappNumber}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
 
        <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-primary/20 bg-card p-8 text-center shadow-elegant">
            <h2 className="font-display text-2xl font-bold text-foreground">Don&apos;t see what you need?</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {config.requestDescription}
            </p>
            <a
              href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent("Hi, I'm looking for a subscription that isn't currently listed on your website. Could you please help me find it?")}`}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/10 hover:bg-primary/95 transition-colors"
            >
              Request a subscription
            </a>
          </div>
        </section>
      </main>
      <SiteFooter footerConfig={footer} contactConfig={contact} />
 

    </div>
  );
}
 
function AllSubscriptionsLogo({ tool, className = "h-8 w-8" }: { tool: ProductDoc; className?: string }) {
  const [failed, setFailed] = useState(false);

  if (tool.iconUrl && !failed) {
    return (
      <div className={`grid place-items-center p-0.5 overflow-hidden ${className}`}>
        <Image
          unoptimized
          width={96}
          height={96}
          src={tool.iconUrl}
          alt={tool.name}
          loading="lazy"
          className="block h-full w-full object-contain object-center"
          onError={() => setFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={`grid place-items-center rounded-md font-display text-[10px] font-extrabold uppercase tracking-tight text-white ${className}`}
      style={{ backgroundColor: `#${tool.color ?? "0A66C2"}` }}
      title={tool.name}
    >
      {tool.name
        .replace(/\b(Pro|Plus|Premium|Cloud|Credits|Business|Elements|Flow|Labs)\b/gi, "")
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)}
    </div>
  );
}
 
function ToolTile({
  tool,
  whatsappNumber,
}: {
  tool: ProductDoc;
  whatsappNumber?: string;
}) {
  return (
    <div
      className="group flex flex-col items-center gap-1.5 sm:gap-3 rounded-lg border border-border bg-card p-2 sm:p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md duration-200 relative"
    >
 
      <div className="flex h-11 w-11 sm:h-20 sm:w-20 items-center justify-center rounded-lg p-1.5 sm:p-3 bg-secondary/40">
        <AllSubscriptionsLogo tool={tool} className="h-full w-full" />
      </div>
      <div className="text-center text-[11px] sm:text-sm font-semibold text-foreground min-w-0 w-full truncate" title={tool.name}>
        {tool.name}
      </div>
      <a
        href={`https://wa.me/${whatsappNumber || '918770066995'}?text=${encodeURIComponent(`Hi, I'm looking for the following subscription(s): ${tool.name}. Could you please help me with the details?`)}`}
        target="_blank"
        rel="noreferrer"
        className="mt-auto inline-flex w-full items-center justify-center gap-1 whitespace-nowrap rounded-full border border-primary/20 bg-secondary px-1 py-0.5 sm:px-2.5 sm:py-1.5 text-[7.5px] min-[375px]:text-[8px] sm:text-[10px] font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground hover:border-transparent"
      >
        Get subscription details
        <ArrowRight className="h-2 w-2 sm:h-3 sm:w-3 shrink-0" />
      </a>
    </div>
  );
}
