import { HomePageClient } from "@/components/marketing/home/home/home-page-client";
import {
  getHomepageData,
  buildStaticOrbitInner,
  buildStaticOrbitOuter,
  buildStaticMarqueeItems,
  buildStaticServices,
} from "@/lib/homepage-data";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "SpendSmart Subscriptions — Premium AI & Professional Tools at 50% Off",
  description: "Same subscriptions. Lower prices. Get LinkedIn Premium, ChatGPT Plus, Adobe, Microsoft Office, Canva, Cursor & 150+ premium tools at up to 50% off. Trusted by 850+ professionals.",
};

// ISR: regenerate the page at most once every 60 seconds
export const revalidate = 60;

export default async function Page() {
  // Fetch from DB — returns null if no config saved yet
  const dbData = await getHomepageData();

  // Build final data: use DB config if present, otherwise fall back to static arrays
  const homepageData = {
    orbitInner:   dbData?.orbitInner   || buildStaticOrbitInner(),
    orbitOuter:   dbData?.orbitOuter   || buildStaticOrbitOuter(),
    marqueeItems: dbData?.marqueeItems || buildStaticMarqueeItems(),
    services:     dbData?.services     || buildStaticServices(),
  };

  return <HomePageClient homepageData={homepageData} />;
}
