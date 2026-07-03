import { ToolsPageClient } from "@/components/marketing/home/tools-page-client";
import { Metadata } from "next";
import connectDB from "@/lib/mongodb";
import ProductIcon from "@/features/shared/model/product-icon";
import { getMarketingConfig } from "@/lib/marketing-data";

export const revalidate = 60; // Cache for 60 seconds

export const metadata: Metadata = {
  title: "All Subscriptions — SpendSmart Subscriptions",
  description: "Browse premium subscriptions: ChatGPT, Claude, LinkedIn Premium, Adobe, Microsoft Office, Cursor, Notion, Lovable, Replit & more. Up to 50% off.",
  openGraph: {
    title: "All Subscriptions — SpendSmart",
    description: "Premium AI, Professional & Creative subscriptions at up to 50% off.",
  },
};

export default async function Page() {
  await connectDB();
  
  // Fetch products and marketing config
  const rawProducts = await ProductIcon.find().sort({ order: 1, name: 1 }).lean();
  const config = await getMarketingConfig();

  // Convert to plain objects for client component
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const products = rawProducts.map((p: any) => ({
    _id: p._id.toString(),
    name: p.name,
    slug: p.slug,
    color: p.color,
    category: p.category,
    domain: p.domain,
    iconUrl: p.iconUrl,
    cloudinaryId: p.cloudinaryId,
  }));

  return (
    <ToolsPageClient 
      products={products} 
      config={config.tools} 
      contact={config.contact} 
      footer={config.footer}
    />
  );
}
