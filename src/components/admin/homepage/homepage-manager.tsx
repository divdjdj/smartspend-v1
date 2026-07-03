'use client';

import { useState, useCallback } from 'react';
import { Loader2, Save, Library, RotateCw, Rows3, Grid3x3 } from 'lucide-react';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ProductLibraryTab, type ProductDoc } from './product-library-tab';
import { OrbitTab }   from './orbit-tab';
import { MarqueeTab } from './marquee-tab';
import { ServicesTab, type ServiceCategory } from './services-tab';

interface HomepageManagerProps {
  products:    ProductDoc[];
  orbitInner:  ProductDoc[];
  orbitOuter:  ProductDoc[];
  marqueeItems: ProductDoc[];
  services:    ServiceCategory[];
}

export function HomepageManager({
  products:    initialProducts,
  orbitInner:  initialOrbitInner,
  orbitOuter:  initialOrbitOuter,
  marqueeItems: initialMarqueeItems,
  services:    initialServices,
}: HomepageManagerProps) {
  // Product library (Products tab manages this locally)
  const [products] = useState<ProductDoc[]>(initialProducts);

  // Section state
  const [orbitInner,   setOrbitInner]   = useState<ProductDoc[]>(initialOrbitInner);
  const [orbitOuter,   setOrbitOuter]   = useState<ProductDoc[]>(initialOrbitOuter);
  const [marqueeItems, setMarqueeItems] = useState<ProductDoc[]>(initialMarqueeItems);
  const [services,     setServices]     = useState<ServiceCategory[]>(initialServices);

  const [saving,  setSaving]  = useState(false);
  const [activeTab, setActiveTab] = useState('products');

  // ── Save section config ────────────────────────────────────────────────────

  async function saveConfig() {
    setSaving(true);
    try {
      const body = {
        orbitInner:   orbitInner.map((p) => p._id),
        orbitOuter:   orbitOuter.map((p) => p._id),
        marqueeItems: marqueeItems.map((p) => p._id),
        services:     services.map((s) => ({
          title: s.title,
          tools: s.tools.map((t) => t._id),
        })),
      };

      const res  = await fetch('/api/admin/homepage/config', {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');

      toast.success('Homepage config saved! Changes will appear within ~60 seconds.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save config');
    } finally {
      setSaving(false);
    }
  }

  // ── Orbit change handler ───────────────────────────────────────────────────

  const handleOrbitChange = useCallback((inner: ProductDoc[], outer: ProductDoc[]) => {
    setOrbitInner(inner);
    setOrbitOuter(outer);
  }, []);

  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">

          {/* Page header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-4 lg:px-6 gap-4">
            <div>
              <h2 className="text-xl font-display font-bold tracking-tight text-foreground">
                Homepage Content
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Manage icons, orbits, marquee and service sections displayed on the homepage.
              </p>
            </div>

            {activeTab !== 'products' && (
              <Button onClick={saveConfig} disabled={saving} className="shrink-0">
                {saving
                  ? <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  : <Save className="h-4 w-4 mr-2" />}
                Save Changes
              </Button>
            )}
          </div>

          {/* ISR notice */}
          <div className="mx-4 lg:mx-6 flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-2.5 text-xs text-amber-600 dark:text-amber-400">
            <RotateCw className="h-3.5 w-3.5 shrink-0" />
            Homepage updates propagate within <strong className="mx-0.5">60 seconds</strong> due to ISR caching.
          </div>

          {/* Tabs */}
          <div className="px-4 lg:px-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-6 flex-wrap h-auto gap-1">
                <TabsTrigger value="products" className="gap-1.5">
                  <Library className="h-4 w-4" /> Products
                  <span className="ml-1 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-bold">{products.length}</span>
                </TabsTrigger>
                <TabsTrigger value="orbit" className="gap-1.5">
                  <RotateCw className="h-4 w-4" /> Orbit
                  <span className="ml-1 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-bold">
                    {orbitInner.length + orbitOuter.length}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="marquee" className="gap-1.5">
                  <Rows3 className="h-4 w-4" /> Marquee
                  <span className="ml-1 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-bold">{marqueeItems.length}</span>
                </TabsTrigger>
                <TabsTrigger value="services" className="gap-1.5">
                  <Grid3x3 className="h-4 w-4" /> Services
                  <span className="ml-1 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-bold">{services.length}</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="products">
                <ProductLibraryTab
                  initialProducts={products}
                  // Bubble product additions/deletions up so other tabs see them
                />
              </TabsContent>

              <TabsContent value="orbit">
                <OrbitTab
                  orbitInner={orbitInner}
                  orbitOuter={orbitOuter}
                  allProducts={products}
                  onChange={handleOrbitChange}
                />
              </TabsContent>

              <TabsContent value="marquee">
                <MarqueeTab
                  items={marqueeItems}
                  allProducts={products}
                  onChange={setMarqueeItems}
                />
              </TabsContent>

              <TabsContent value="services">
                <ServicesTab
                  categories={services}
                  allProducts={products}
                  onChange={setServices}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
