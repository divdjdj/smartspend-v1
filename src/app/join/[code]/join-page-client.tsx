"use client";
 
import { useEffect, useState, useMemo } from "react";
import { Gift, Loader2, Sparkles, AlertCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { InquiryForm } from "@/components/marketing/home/main/inquiry-form";
import { SiteHeader, SiteFooter } from "@/components/marketing/layout/site-chrome";
import Image from "next/image";
import type { ProductDoc } from "@/components/admin/website/product-library-tab";
 
const CATEGORIES = [
  "All",
  "Professional",
  "AI",
  "Developer",
  "Creative",
  "Product/Marketing",
  "Business/Operations",
  "OTT",
  "Credits",
] as const;
type Category = (typeof CATEGORIES)[number];
 
const CATEGORY_LABELS: Record<Category, string> = {
  All: "All",
  Professional: "Professional Tools",
  AI: "AI Assistants",
  Developer: "Developer Tools",
  Creative: "Design & Creative Tools",
  "Product/Marketing": "Product, Marketing & Growth",
  "Business/Operations": "Business & Operations",
  OTT: "OTT Platforms",
  Credits: "Platform Credits",
};
 
interface JoinPageClientProps {
  code: string;
  products: ProductDoc[];
}
 
export function JoinPageClient({ code, products }: JoinPageClientProps) {
  const uppercaseCode = code.toUpperCase();
  
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [discountAmount, setDiscountAmount] = useState(500);
 
  useEffect(() => {
    async function trackClickAndValidate() {
      try {
        const clickRes = await fetch("/api/public/referral/track-click", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: uppercaseCode })
        });
 
        if (!clickRes.ok) {
          setStatus("error");
          return;
        }
 
        const infoRes = await fetch(`/api/public/referral/${uppercaseCode}`);
        if (infoRes.ok) {
          const info = await infoRes.json();
          setDiscountAmount(info.discountAmount);
          setStatus("success");
        } else {
          setStatus("error");
        }
      } catch (err) {
        console.error("Invite landing click tracking failed:", err);
        setStatus("error");
      }
    }
 
    trackClickAndValidate();
  }, [uppercaseCode]);
 
  const groupedTools = useMemo(() => {
    const groups: Record<Category, ProductDoc[]> = {
      All: [],
      Professional: [],
      AI: [],
      Developer: [],
      Creative: [],
      "Product/Marketing": [],
      "Business/Operations": [],
      OTT: [],
      Credits: [],
    };
    products.forEach((t) => {
      if (t.category in groups) {
        groups[t.category as Category].push(t);
      }
    });
    return CATEGORIES.filter((c) => c !== "All")
      .map((c) => ({ category: c, tools: groups[c] || [] }))
      .filter((g) => g.tools.length > 0);
  }, [products]);
 
  return (
    <div className="min-h-screen bg-background relative flex flex-col overflow-hidden">
      <SiteHeader />
      
      {/* Dynamic Background Gradients */}
      <div className="absolute top-[10%] left-[-15%] w-[50%] h-[50%] bg-brand/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-15%] w-[50%] h-[50%] bg-gold/5 rounded-full blur-[140px] pointer-events-none" />
 
      <main className="flex-1 relative z-10 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {status === "loading" && (
          <div className="flex flex-col items-center justify-center gap-4 text-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-brand" />
            <h2 className="text-xl font-display font-bold">Setting up your discounts...</h2>
            <p className="text-sm text-muted-foreground">Verifying invitation code {uppercaseCode}</p>
          </div>
        )}
 
        {status === "error" && (
          <div className="max-w-md mx-auto bg-card/30 border border-destructive/15 backdrop-blur-xl rounded-3xl p-8 shadow-elegant text-center flex flex-col items-center gap-4 mt-10">
            <div className="h-14 w-14 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center">
              <AlertCircle className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground">Link Expired or Invalid</h2>
            <p className="text-sm text-muted-foreground max-w-sm">
              The invitation code <span className="font-mono font-semibold text-destructive">{uppercaseCode}</span> does not exist or is invalid.
            </p>
            <Link href="/" className="mt-2 inline-flex h-11 items-center justify-center px-6 text-sm font-semibold rounded-xl bg-card border border-border/20 text-foreground hover:bg-soft transition-all">
              Go to Homepage
            </Link>
          </div>
        )}
 
        {status === "success" && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start"
          >
            {/* LEFT COLUMN: Inquiry Form & Bonus */}
            <div className="space-y-8">
              {/* Reward/Bonus Highlight */}
              <div className="bg-card/25 border border-border/10 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 shadow-elegant relative overflow-hidden">
                <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-gradient-brand opacity-15 blur-2xl pointer-events-none" />
                
                <div className="flex flex-col items-center text-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-gradient-brand text-primary-foreground flex items-center justify-center shadow-soft relative">
                    <Gift className="h-7 w-7" />
                    <span className="absolute -top-1 -right-1 h-4 w-4 bg-gold text-brand font-bold text-[8px] rounded-full flex items-center justify-center animate-bounce">
                      <Sparkles className="h-2 w-2" />
                    </span>
                  </div>
                  
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                      <ShieldCheck className="h-3.5 w-3.5" /> Invite Applied
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight mt-2">
                      You&apos;re Invited to <span className="text-gradient">SpendSmart</span>
                    </h1>
                  </div>
 
                  <div className="w-full bg-soft/20 border border-border/5 rounded-2xl p-4 flex flex-col items-center gap-1 mt-2">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Your Invite Discount</span>
                    <span className="text-3xl font-display font-black text-foreground">₹{discountAmount} OFF</span>
                    <span className="text-xs text-muted-foreground mt-1">Automatically deducted from your first subscription purchase.</span>
                  </div>
                </div>
              </div>
 
              {/* Inquiry Form */}
              <div className="bg-card/25 border border-border/10 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 shadow-elegant">
                <h2 className="text-xl font-display font-bold mb-2">Claim your discount</h2>
                <p className="text-sm text-muted-foreground mb-4">Fill out the form below to get started with your premium subscriptions.</p>
                <InquiryForm />
              </div>
            </div>
 
            {/* RIGHT COLUMN: Tools List */}
            <div className="lg:sticky lg:top-24 h-full max-h-[85vh] flex flex-col">
              <div className="mb-6 flex flex-col">
                <h2 className="text-3xl font-display font-bold text-foreground">Our Services</h2>
                <p className="text-sm text-muted-foreground mt-1">Explore premium subscriptions at up to 50% off.</p>
              </div>
              
              <div className="flex-1 overflow-y-auto pr-2 sm:pr-4 pb-12 space-y-10 custom-scrollbar">
                {groupedTools.map(({ category, tools }) => (
                  <div key={category} className="space-y-4">
                    <div className="flex items-center gap-3">
                      <h3 className="font-display text-sm font-bold tracking-tight text-foreground/80 uppercase">
                        {CATEGORY_LABELS[category]}
                      </h3>
                      <div className="h-px flex-1 bg-gradient-to-r from-border/80 to-transparent" />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {tools.map((t) => (
                        <ToolTile key={`${t.name}-${t.category}`} tool={t} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </main>
      
      <SiteFooter />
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
          width={64}
          height={64} 
          src={tool.iconUrl}
          alt={tool.name}
          loading="lazy"
          className="block h-full w-full object-contain object-center transition-transform"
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
 
function ToolTile({ tool }: { tool: ProductDoc }) {
  return (
    <div className="group flex flex-col items-center gap-2 rounded-xl border border-border bg-card/60 p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md duration-200">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg p-2 bg-secondary/40">
        <AllSubscriptionsLogo tool={tool} className="h-full w-full" />
      </div>
      <div className="text-center text-xs font-semibold text-foreground min-w-0 w-full truncate" title={tool.name}>
        {tool.name}
      </div>
    </div>
  );
}
