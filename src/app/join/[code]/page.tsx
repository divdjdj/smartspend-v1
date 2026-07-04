import connectDB from "@/lib/mongodb";
import ProductIcon from "@/features/shared/model/product-icon";
import { JoinPageClient } from "./join-page-client";
import type { ProductDoc } from "@/components/admin/website/product-library-tab";
 
export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  await connectDB();
  
  // Fetch products directly from the database (All Products) sorted by configured order
  const rawProducts = await ProductIcon.find().sort({ order: 1, name: 1 }).lean();
  
  // Serialize Mongo documents for the client component
  const products: ProductDoc[] = rawProducts.map((p: any) => ({
    _id:          p._id.toString(),
    name:         p.name,
    slug:         p.slug,
    color:        p.color,
    category:     p.category,
    domain:       p.domain,
    iconUrl:      p.iconUrl,
    cloudinaryId: p.cloudinaryId,
  }));
 
  const { code } = await params;
 
  return <JoinPageClient code={code} products={products} />;
}
