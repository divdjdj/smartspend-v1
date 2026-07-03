"use client";

import { Users, Zap, Handshake, Tag, Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";
import { ToolsOrbit } from "@/components/marketing/home/tools-orbit";
import { WhatsAppIcon } from "@/components/marketing/layout/site-chrome";
import type { ResolvedProduct } from "@/data/icon-registry";
import { Button } from "@/components/ui/button";

const HERO_STATS = [
  { value: "850+", label: "Professionals Served", icon: Users, color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" },
  { value: "1,500+", label: "Activations Done", icon: Zap, color: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
  { value: "150+", label: "Trusted Resellers", icon: Handshake, color: "text-blue-500 bg-blue-500/10 border-blue-500/20" },
  { value: "50%+", label: "Guaranteed Savings", icon: Tag, color: "text-rose-500 bg-rose-500/10 border-rose-500/20" },
];

interface HeroSectionProps {
  orbitInner?: ResolvedProduct[];
  orbitOuter?: ResolvedProduct[];
}

export function HeroSection({ orbitInner, orbitOuter }: HeroSectionProps = {}) {
  return (
    <section className="relative overflow-hidden bg-background py-16 sm:py-20 lg:py-28">
      {/* Premium Background Decorative Elements */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      <div className="absolute left-10 top-20 h-96 w-96 rounded-full bg-primary/10 opacity-30 blur-3xl" />
      <div className="absolute right-10 bottom-10 h-[400px] w-[400px] rounded-full bg-emerald-500/5 opacity-25 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-8">
        {/* Left Side Content - Natural order first on mobile, and lg:col-span-7 */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <span className="block font-display text-xs font-bold uppercase tracking-[0.25em] text-primary sm:text-sm">
            Stop overpaying for subscriptions
          </span>

          <h1 className="mt-3.5 font-display text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-extrabold leading-[1.08] tracking-tight text-foreground">
            Same Subscriptions.
            <br />
            <span className="bg-gradient-to-r from-primary via-emerald-500 to-teal-500 bg-clip-text text-transparent drop-shadow-sm">
              Lower Prices.
            </span>
          </h1>

          <div className="mt-6 h-[2px] w-24 bg-gradient-to-r from-primary via-emerald-500 to-teal-500 rounded-full" />

          {/* Mobile Orbit Visual - Inserted between Heading and Description */}
          <div className="block lg:hidden my-8 relative flex flex-col items-center justify-center">
            <div className="absolute -inset-4 rounded-full bg-primary/5 opacity-50 blur-3xl" aria-hidden />
            <div className="relative z-10 w-full transition-transform duration-500 hover:scale-[1.02]">
              <ToolsOrbit orbitInner={orbitInner} orbitOuter={orbitOuter} />
            </div>
          </div>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg lg:text-xl lg:leading-relaxed">
            We help professionals and businesses access premium subscriptions across various categories, including Professional, AI, Design, Productivity and more, through official gift vouchers with 50%+ savings.
          </p>

          {/* Action buttons */}
          <div className="mt-6 sm:mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:flex-wrap">
            <Button asChild size="lg" className="w-full sm:w-auto rounded-full font-bold shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/35 transition-all duration-300">
              <Link href="/tools">
                <Sparkles className="h-5 w-5 animate-pulse" />
                Explore All Products
                <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto rounded-full border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 transition-all duration-300">
              <a
                href="https://wa.me/918770066995?text=Hi%2C%20I%27m%20looking%20for%20a%20subscription%20from%20your%20website.%20Could%20you%20please%20help%20me%3F"
                target="_blank"
                rel="noreferrer"
              >
                <WhatsAppIcon className="h-5 w-5 fill-current text-emerald-500" />
                WhatsApp Us
              </a>
            </Button>
          </div>

          {/* Grid Stats */}
          <div className="mt-8 sm:mt-12 grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
            {HERO_STATS.map((s) => (
              <div
                key={s.label}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card/30 backdrop-blur-sm p-3 sm:p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-border/80 hover:shadow-md hover:bg-card/50"
              >
                <div className="absolute -right-4 -top-4 h-12 w-12 rounded-full bg-primary/5 blur-xl transition-all duration-300 group-hover:scale-150" />
                <div className="flex items-center gap-2.5">
                  <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border ${s.color} transition-all duration-300 group-hover:scale-105`}>
                    <s.icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="font-display text-lg font-extrabold leading-none text-foreground tracking-tight sm:text-2xl">
                    {s.value}
                  </div>
                </div>
                <div className="mt-2.5 sm:mt-3.5 text-[10px] sm:text-[10.5px] font-bold uppercase leading-tight tracking-[0.14em] text-muted-foreground/80">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side Orbit (Interactive 3D Look) - Desktop only */}
        <div className="hidden lg:flex lg:col-span-5 relative flex-col items-center justify-center">
          <div className="absolute -inset-4 rounded-full bg-primary/5 opacity-50 blur-3xl" aria-hidden />
          <div className="relative z-10 w-full transition-transform duration-500 hover:scale-[1.02]">
            <ToolsOrbit orbitInner={orbitInner} orbitOuter={orbitOuter} />
          </div>
        </div>
      </div>
    </section>
  );
}
