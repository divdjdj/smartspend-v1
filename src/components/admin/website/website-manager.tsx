'use client';

import { useState, useCallback } from 'react';
import { Loader2, Save, RotateCw } from 'lucide-react';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ProductLibraryTab, type ProductDoc } from './product-library-tab';
import { OrbitTab }   from './orbit-tab';
import { MarqueeTab } from './marquee-tab';
import { GlobalContactForm, ToolsForm, ReferralForm, PrivacyForm, FaqForm, AboutForm, HowPricesAreLowerForm, FooterForm, CommunityForm } from './marketing-forms';
import type { IMarketingConfig } from '@/features/shared/model/marketing-config';
import { ServiceCategory, ServicesTab } from './services-tab';
import { EditProductModal } from './edit-product-modal';

interface WebsiteManagerProps {
  products:    ProductDoc[];
  orbitInner:  ProductDoc[];
  orbitOuter:  ProductDoc[];
  marqueeItems: ProductDoc[];
  services:    ServiceCategory[];
  marketingConfig: IMarketingConfig;
}

export function WebsiteManager({
  products:    initialProducts,
  orbitInner:  initialOrbitInner,
  orbitOuter:  initialOrbitOuter,
  marqueeItems: initialMarqueeItems,
  services:    initialServices,
  marketingConfig,
}: WebsiteManagerProps) {
  // Product library
  const [products, setProducts] = useState<ProductDoc[]>(initialProducts);

  // Section state
  const [orbitInner,   setOrbitInner]   = useState<ProductDoc[]>(initialOrbitInner);
  const [orbitOuter,   setOrbitOuter]   = useState<ProductDoc[]>(initialOrbitOuter);
  const [marqueeItems, setMarqueeItems] = useState<ProductDoc[]>(initialMarqueeItems);
  const [services,     setServices]     = useState<ServiceCategory[]>(initialServices);

  const [saving,  setSaving]  = useState(false);
  const [resetting, setResetting] = useState(false);
  const [activeTab, setActiveTab] = useState('products');

  const [editingProduct, setEditingProduct] = useState<ProductDoc | null>(null);
  const [showEditModal,  setShowEditModal]  = useState(false);

  // ── Edit/Delete Handlers ──────────────────────────────────────────────────
  const handleEditProduct = useCallback((product: ProductDoc) => {
    setEditingProduct(product);
    setShowEditModal(true);
  }, []);

  const handleProductUpdated = useCallback((updated: ProductDoc) => {
    setProducts((prev) => prev.map((p) => p._id === updated._id ? updated : p));
    
    // Also update any layout section states containing this product
    const updateInList = (list: ProductDoc[]) =>
      list.map((p) => p._id === updated._id ? updated : p);

    setOrbitInner((prev) => updateInList(prev));
    setOrbitOuter((prev) => updateInList(prev));
    setMarqueeItems((prev) => updateInList(prev));
    setServices((prev) =>
      prev.map((s) => ({
        ...s,
        tools: updateInList(s.tools),
      }))
    );
  }, []);

  const handleProductDelete = useCallback(async (id: string, name: string) => {
    if (!confirm(`Delete "${name}" from the library? This will also remove it from all layout sections and cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/homepage/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');

      // Update shared products list
      setProducts((prev) => prev.filter((p) => p._id !== id));

      // Remove from layout sections
      const filterFromList = (list: ProductDoc[]) => list.filter((p) => p._id !== id);
      setOrbitInner((prev) => filterFromList(prev));
      setOrbitOuter((prev) => filterFromList(prev));
      setMarqueeItems((prev) => filterFromList(prev));
      setServices((prev) =>
        prev.map((s) => ({
          ...s,
          tools: filterFromList(s.tools),
        }))
      );

      toast.success(`"${name}" has been deleted.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    }
  }, []);

  // ── Save homepage config ────────────────────────────────────────────────────
  // Note: Marketing tabs have their own save buttons in their respective forms.
  async function resetHomepageLayout() {
    if (!confirm('Are you sure you want to reset the layout (Orbit, Marquee, and Services) back to default static configuration? This will overwrite your current layout arrangement.')) {
      return;
    }
    setResetting(true);
    try {
      const res = await fetch('/api/admin/homepage/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reset failed');

      setOrbitInner(data.data.orbitInner);
      setOrbitOuter(data.data.orbitOuter);
      setMarqueeItems(data.data.marqueeItems);
      setServices(data.data.services);

      toast.success('Homepage layout has been reset to defaults! Changes will propagate shortly.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to reset homepage layout');
    } finally {
      setResetting(false);
    }
  }

  async function saveHomepageConfig() {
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
        productsOrder: products.map((p) => p._id),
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
      toast.error(err instanceof Error ? err.message : 'Failed to save homepage config');
    } finally {
      setSaving(false);
    }
  }

  // ── Orbit change handler ───────────────────────────────────────────────────
  const handleOrbitChange = useCallback((inner: ProductDoc[], outer: ProductDoc[]) => {
    setOrbitInner(inner);
    setOrbitOuter(outer);
  }, []);

  const isHomepageTab = ['products', 'orbit', 'marquee', 'services'].includes(activeTab);

  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">

          {/* Page header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-4 lg:px-6 gap-4">
            <div>
              <h2 className="text-xl font-display font-bold tracking-tight text-foreground">
                Website Management
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Manage all content, icons, texts, and contact info across the website.
              </p>
            </div>

            {isHomepageTab && (
              <div className="flex gap-2 shrink-0">
                {activeTab !== 'products' && (
                  <Button variant="outline" onClick={resetHomepageLayout} disabled={resetting || saving}>
                    {resetting
                      ? <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      : <RotateCw className="h-4 w-4 mr-2" />}
                    Reset Layout
                  </Button>
                )}
                <Button onClick={saveHomepageConfig} disabled={saving || resetting}>
                  {saving
                    ? <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    : <Save className="h-4 w-4 mr-2" />}
                  {activeTab === 'products' ? 'Publish Product Changes' : 'Save Homepage Layout'}
                </Button>
              </div>
            )}
          </div>

          {/* ISR notice */}
          <div className="mx-4 lg:mx-6 flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-2.5 text-xs text-amber-600 dark:text-amber-400">
            <RotateCw className="h-3.5 w-3.5 shrink-0" />
            Website updates propagate within <strong className="mx-0.5">60 seconds</strong> due to ISR caching.
          </div>

          {/* Tabs */}
          <div className="px-4 lg:px-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <div className="w-full overflow-x-auto pb-1 scrollbar-none">
                <TabsList className="inline-flex w-max gap-1 p-1 mb-6 h-auto">
                  <TabsTrigger value="products">Products</TabsTrigger>
                  <TabsTrigger value="orbit">Orbit</TabsTrigger>
                  <TabsTrigger value="marquee">Marquee</TabsTrigger>
                  <TabsTrigger value="services">Services</TabsTrigger>
                  <TabsTrigger value="community">WhatsApp Community</TabsTrigger>
                  <TabsTrigger value="contact">Global Contact</TabsTrigger>
                  <TabsTrigger value="tools">Tools Page</TabsTrigger>
                  <TabsTrigger value="referral">Referral</TabsTrigger>
                  <TabsTrigger value="privacy">Privacy</TabsTrigger>
                  <TabsTrigger value="faq">FAQ</TabsTrigger>
                  <TabsTrigger value="about">About</TabsTrigger>
                  <TabsTrigger value="howPricesAreLower">How It Works</TabsTrigger>
                  <TabsTrigger value="footer">Footer</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="products">
                <ProductLibraryTab products={products} setProducts={setProducts} />
              </TabsContent>

              <TabsContent value="orbit">
                <OrbitTab
                  orbitInner={orbitInner}
                  orbitOuter={orbitOuter}
                  allProducts={products}
                  onChange={handleOrbitChange}
                  onEditProduct={handleEditProduct}
                  onDeleteProduct={handleProductDelete}
                />
              </TabsContent>

              <TabsContent value="marquee">
                <MarqueeTab
                  items={marqueeItems}
                  allProducts={products}
                  onChange={setMarqueeItems}
                  onEditProduct={handleEditProduct}
                  onDeleteProduct={handleProductDelete}
                />
              </TabsContent>

              <TabsContent value="services">
                <ServicesTab
                  categories={services}
                  allProducts={products}
                  onChange={setServices}
                  onEditProduct={handleEditProduct}
                  onDeleteProduct={handleProductDelete}
                />
              </TabsContent>

              <TabsContent value="community"><CommunityForm config={marketingConfig} /></TabsContent>
              <TabsContent value="contact"><GlobalContactForm config={marketingConfig} /></TabsContent>
              <TabsContent value="tools"><ToolsForm config={marketingConfig} /></TabsContent>
              <TabsContent value="referral"><ReferralForm config={marketingConfig} /></TabsContent>
              <TabsContent value="privacy"><PrivacyForm config={marketingConfig} /></TabsContent>
              <TabsContent value="faq"><FaqForm config={marketingConfig} /></TabsContent>
              <TabsContent value="about"><AboutForm config={marketingConfig} /></TabsContent>
              <TabsContent value="howPricesAreLower"><HowPricesAreLowerForm config={marketingConfig} /></TabsContent>
              <TabsContent value="footer"><FooterForm config={marketingConfig} /></TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      <EditProductModal
        product={editingProduct}
        open={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditingProduct(null);
        }}
        onUpdated={handleProductUpdated}
      />
    </div>
  );
}
