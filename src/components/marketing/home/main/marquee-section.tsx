"use client";

import Image from "next/image";
import { MARQUEE_TOOLS } from "@/data/tools";
import type { ResolvedProduct } from "@/data/icon-registry";

interface MarqueeSectionProps {
  marqueeItems?: ResolvedProduct[];
}

export function MarqueeSection({ marqueeItems }: MarqueeSectionProps = {}) {
  // Use DB items if provided, otherwise fall back to static MARQUEE_TOOLS
  const items: ResolvedProduct[] = marqueeItems && marqueeItems.length > 0
    ? marqueeItems
    : MARQUEE_TOOLS.map((t, i) => ({
        _id:      `static-${i}`,
        name:     t.name,
        slug:     t.slug,
        color:    t.color || '000000',
        category: t.category,
        domain:   t.domain,
      }));

  // Resolve display icon for a marquee item
  function getLogoSrc(item: ResolvedProduct): string {
    if (item.iconUrl) return item.iconUrl;
    if (item.domain)  return `https://www.google.com/s2/favicons?domain=${item.domain}&sz=128`;
    if (item.slug)    return `https://cdn.simpleicons.org/${item.slug}/${item.color ?? '000000'}`;
    return `https://www.google.com/s2/favicons?domain=google.com&sz=128`;
  }

  const tripled = [...items, ...items, ...items];

  return (
    <section className="relative mx-auto max-w-7xl px-4 pb-10 sm:pb-16 sm:px-6 lg:px-8 overflow-hidden">
      {/* Marquee Track container */}
      <div className="relative overflow-hidden py-6 bg-gradient-to-b from-card/10 via-card/30 to-transparent rounded-3xl border border-border/10 p-4 sm:p-6">
        {/* Left Side Fade Shadow */}
        <div className="pointer-events-none absolute left-0 top-0 z-20 h-full w-20 bg-gradient-to-r from-background via-background/30 to-transparent sm:w-32" />
        {/* Right Side Fade Shadow */}
        <div className="pointer-events-none absolute right-0 top-0 z-20 h-full w-20 bg-gradient-to-l from-background via-background/30 to-transparent sm:w-32" />

        {/* Single Scrolling Flow */}
        <div className="flex overflow-hidden select-none">
          <div className="flex w-max items-center gap-5 px-2 animate-marquee">
            {tripled.map((item, i) => {
              const logoSrc = getLogoSrc(item);
              return (
                <div
                  key={`${item.name}-${i}`}
                  className="group flex shrink-0 items-center gap-3 rounded-full border border-border/50 bg-card/60 py-2.5 pl-3 pr-6 shadow-sm backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:border-primary/40 hover:bg-card hover:shadow-md hover:shadow-primary/5 cursor-pointer"
                  title={item.name}
                >
                  {/* Circular Logo Frame */}
                  <div className="relative grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white p-1.5 shadow-md ring-1 ring-border/10 overflow-hidden">
                    <Image
                      width={48}
                      height={48}
                      src={logoSrc}
                      alt={item.name}
                      loading="lazy"
                      unoptimized
                      className="h-full w-full object-contain object-center"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          `https://cdn.simpleicons.org/${item.slug || 'google'}`;
                      }}
                    />
                  </div>
                  {/* Subscription Name */}
                  <span className="whitespace-nowrap text-xs font-bold tracking-tight text-foreground/80 transition-colors group-hover:text-foreground">
                    {item.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
