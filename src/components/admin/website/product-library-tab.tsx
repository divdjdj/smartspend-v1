'use client';

import { useState, useRef, useCallback } from 'react';
import { Plus, Trash2, Search, Loader2, UploadCloud, Pencil, ChevronUp, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { IconUploadCell } from './icon-upload-cell';
import { AddProductModal } from './add-product-modal';
import { EditProductModal } from './edit-product-modal';

export interface ProductDoc {
  _id:          string;
  name:         string;
  slug:         string;
  color:        string;
  category:     string;
  domain?:      string;
  iconUrl?:     string;
  cloudinaryId?: string;
  order?:       number;
}

interface ProductLibraryTabProps {
  products: ProductDoc[];
  setProducts: React.Dispatch<React.SetStateAction<ProductDoc[]>>;
}

const CATEGORIES = [
  'All', 'AI', 'Professional', 'Creative', 'Developer', 'Productivity',
  'Marketing', 'Credits', 'Product/Marketing', 'Business/Operations', 'OTT',
];

export function ProductLibraryTab({ products, setProducts }: ProductLibraryTabProps) {
  const [search,       setSearch]       = useState('');
  const [category,     setCategory]     = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [deleting,     setDeleting]     = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<ProductDoc | null>(null);
  const [showEditModal,  setShowEditModal]  = useState(false);
  const bulkInputRef                   = useRef<HTMLInputElement>(null);

  // ── Derived filtered list ──────────────────────────────────────────────────
  const filtered = products.filter((p) => {
    const matchSearch   = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.slug.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === 'All' || p.category === category;
    return matchSearch && matchCategory;
  });

  // ── Icon updated callback ──────────────────────────────────────────────────
  const handleIconUploaded = useCallback((id: string, iconUrl: string) => {
    setProducts((prev) => prev.map((p) => p._id === id ? { ...p, iconUrl } : p));
  }, []);

  const handleIconDeleted = useCallback((id: string) => {
    setProducts((prev) => prev.map((p) => p._id === id ? { ...p, iconUrl: undefined } : p));
  }, []);

  // ── Add product ────────────────────────────────────────────────────────────
  const handleCreated = useCallback((product: Record<string, unknown>) => {
    setProducts((prev) => [...prev, product as unknown as ProductDoc]);
  }, [setProducts]);

  // ── Edit product ───────────────────────────────────────────────────────────
  const handleUpdated = useCallback((updated: ProductDoc) => {
    setProducts((prev) => prev.map((p) => p._id === updated._id ? updated : p));
  }, [setProducts]);

  const handleEditClick = useCallback((product: ProductDoc) => {
    setEditingProduct(product);
    setShowEditModal(true);
  }, []);

  const moveProduct = useCallback((product: ProductDoc, direction: -1 | 1) => {
    const idx = products.findIndex((p) => p._id === product._id);
    if (idx === -1) return;

    const filteredIdx = filtered.findIndex((p) => p._id === product._id);
    if (filteredIdx === -1) return;

    const swapFilteredIdx = filteredIdx + direction;
    if (swapFilteredIdx < 0 || swapFilteredIdx >= filtered.length) return;

    const swapProduct = filtered[swapFilteredIdx];
    const swapIdx = products.findIndex((p) => p._id === swapProduct._id);
    if (swapIdx === -1) return;

    const next = [...products];
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    setProducts(next);
  }, [products, filtered, setProducts]);

  // ── Delete product ─────────────────────────────────────────────────────────
  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}" from the library? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      const res  = await fetch(`/api/admin/homepage/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success(`"${name}" deleted.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeleting(null);
    }
  }

  // ── Bulk upload ────────────────────────────────────────────────────────────
  async function handleBulkUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setBulkUploading(true);
    try {
      const form = new FormData();
      files.forEach((f) => form.append('icons', f));

      const res  = await fetch('/api/admin/homepage/products/bulk-upload', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Bulk upload failed');

      const { summary } = data;
      toast.success(`Bulk upload done — ${summary.uploaded} uploaded, ${summary.skipped} skipped, ${summary.errors} errors.`);

      // Refresh products list
      const refreshRes  = await fetch('/api/admin/homepage/products?limit=500');
      const refreshData = await refreshRes.json();
      if (refreshData.success) setProducts(refreshData.products);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Bulk upload failed');
    } finally {
      setBulkUploading(false);
      if (bulkInputRef.current) bulkInputRef.current.value = '';
    }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                category === c
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => bulkInputRef.current?.click()}
            disabled={bulkUploading}
          >
            {bulkUploading ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <UploadCloud className="h-4 w-4 mr-1.5" />}
            Bulk Upload
          </Button>
          <Button size="sm" onClick={() => setShowAddModal(true)}>
            <Plus className="h-4 w-4 mr-1.5" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Stats */}
      <p className="text-xs text-muted-foreground">
        Showing {filtered.length} of {products.length} products
        {products.filter((p) => p.iconUrl).length > 0 && (
          <span className="ml-2 text-emerald-600 dark:text-emerald-400 font-semibold">
            · {products.filter((p) => p.iconUrl).length} with Cloudinary icons
          </span>
        )}
      </p>

      {/* Product grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((product) => (
          <div
            key={product._id}
            className="group flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm hover:border-primary/30 transition-colors"
          >
            <IconUploadCell
              productId={product._id}
              currentUrl={product.iconUrl}
              name={product.name}
              onUploaded={(url) => handleIconUploaded(product._id, url)}
              onDeleted={() => handleIconDeleted(product._id)}
            />

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{product.name}</p>
              <p className="text-xs text-muted-foreground truncate font-mono">{product.slug}</p>
              <Badge variant="secondary" className="mt-1 text-[10px] px-1.5 py-0">
                {product.category}
              </Badge>
            </div>

            <div className="hidden group-hover:flex items-center gap-1 shrink-0">
              <button
                onClick={() => moveProduct(product, -1)}
                className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                title="Move product up/left"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <button
                onClick={() => moveProduct(product, 1)}
                className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                title="Move product down/right"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
              <button
                onClick={() => handleEditClick(product)}
                className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                title="Edit product details"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                onClick={() => handleDelete(product._id, product.name)}
                disabled={deleting === product._id}
                className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                title="Delete product"
              >
                {deleting === product._id
                  ? <Loader2 className="h-4 w-4 animate-spin" />
                  : <Trash2 className="h-4 w-4" />}
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
          <p className="text-sm">No products found.</p>
          <Button variant="ghost" size="sm" className="mt-3" onClick={() => { setSearch(''); setCategory('All'); }}>
            Clear filters
          </Button>
        </div>
      )}

      {/* Hidden file inputs */}
      <input ref={bulkInputRef} type="file" multiple accept="image/*" className="hidden" onChange={handleBulkUpload} />

      <AddProductModal open={showAddModal} onClose={() => setShowAddModal(false)} onCreated={handleCreated} />

      <EditProductModal
        product={editingProduct}
        open={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditingProduct(null);
        }}
        onUpdated={handleUpdated}
      />
    </div>
  );
}
