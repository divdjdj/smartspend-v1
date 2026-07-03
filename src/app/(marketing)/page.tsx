import { HomePageClient } from "@/components/marketing/home/home/home-page-client";
import {
  getHomepageData,
  buildStaticOrbitInner,
  buildStaticOrbitOuter,
  buildStaticMarqueeItems,
  buildStaticServices,
} from "@/lib/homepage-data";
import { getMarketingConfig } from "@/lib/marketing-data";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "SpendSmart Subscriptions | Stop Overpaying for Subscriptions",
  description: "Save 50%+ on LinkedIn Premium, ChatGPT, Claude Pro, Canva, and 80+ premium subscriptions through genuine promotional vouchers.",
  robots: {
    index: true,
    follow: true,
    'max-image-preview': 'none',
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'none',
    },
  },
  openGraph: {
    title: "SpendSmart Subscriptions | Stop Overpaying for Subscriptions",
    description: "Save 50%+ on LinkedIn Premium, ChatGPT, Claude Pro, Canva, and 80+ premium subscriptions through genuine promotional vouchers.",
    type: "website",
    images: [],
  },
  twitter: {
    card: "summary",
    title: "SpendSmart Subscriptions | Stop Overpaying for Subscriptions",
    description: "Save 50%+ on LinkedIn Premium, ChatGPT, Claude Pro, Canva, and 80+ premium subscriptions through genuine promotional vouchers.",
    images: [],
  }
};

// ISR: regenerate the page at most once every 60 seconds
export const revalidate = 60;

export default async function Page() {
  // Fetch from DB — returns null if no config saved yet
  const [dbData, marketingConfig] = await Promise.all([
    getHomepageData(),
    getMarketingConfig(),
  ]);

  // Build final data: use DB config if present, otherwise fall back to static arrays
  const homepageData = {
    orbitInner:   dbData?.orbitInner   || buildStaticOrbitInner(),
    orbitOuter:   dbData?.orbitOuter   || buildStaticOrbitOuter(),
    marqueeItems: dbData?.marqueeItems || buildStaticMarqueeItems(),
    services:     dbData?.services     || buildStaticServices(),
  };

  return <HomePageClient homepageData={homepageData} marketingConfig={marketingConfig} />;
}
