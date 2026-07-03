import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import connectDB from '@/lib/mongodb';
import ProductIcon from '@/features/shared/model/product-icon';
import { getHomepageData, seedProductsIfEmpty } from '@/lib/homepage-data';
import { HomepageManager } from '@/components/admin/homepage/homepage-manager';
import type { ProductDoc } from '@/components/admin/homepage/product-library-tab';
import type { ServiceCategory } from '@/components/admin/homepage/services-tab';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Homepage Content — SpendSmart Admin',
};

export default async function AdminHomepagePage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== 'admin') {
    redirect('/login');
  }

  await connectDB();
  await seedProductsIfEmpty();

  // Fetch all products for the library
  const rawProducts = await ProductIcon.find().sort({ name: 1 }).lean();
  const products: ProductDoc[] = rawProducts.map((p) => ({
    _id:          p._id.toString(),
    name:         p.name,
    slug:         p.slug,
    color:        p.color,
    category:     p.category,
    domain:       p.domain,
    iconUrl:      p.iconUrl,
    cloudinaryId: p.cloudinaryId,
  }));

  // Fetch current section config
  const homepageData = await getHomepageData();

  // Helper to convert ResolvedProduct → ProductDoc (already compatible shape)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const toProductDoc = (p: any): ProductDoc => ({ ...p, _id: String(p._id) });

  const orbitInner   = (homepageData?.orbitInner   || []).map(toProductDoc);
  const orbitOuter   = (homepageData?.orbitOuter   || []).map(toProductDoc);
  const marqueeItems = (homepageData?.marqueeItems || []).map(toProductDoc);
  const services: ServiceCategory[] = (homepageData?.services || []).map((s) => ({
    title: s.title,
    tools: s.tools.map(toProductDoc),
  }));

  return (
    <HomepageManager
      products={products}
      orbitInner={orbitInner}
      orbitOuter={orbitOuter}
      marqueeItems={marqueeItems}
      services={services}
    />
  );
}
