'use client';

import { useState, useCallback } from 'react';
import { ChevronUp, ChevronDown, Plus, X, Search, Pencil, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import type { ProductDoc } from './product-library-tab';

interface RingEditorProps {
  label:    string;
  items:    ProductDoc[];
  onChange: (items: ProductDoc[]) => void;
  allProducts: ProductDoc[];
  onEditProduct: (product: ProductDoc) => void;
  onDeleteProduct: (id: string, name: string) => void;
}

function RingEditor({ label, items, onChange, allProducts, onEditProduct, onDeleteProduct }: RingEditorProps) {
  const [search, setSearch] = useState('');
  const [open,   setOpen]   = useState(false);

  const available = allProducts.filter(
    (p) => !items.some((i) => i._id === p._id) &&
      (!search || p.name.toLowerCase().includes(search.toLowerCase()))
  );

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...items];
    const swap = idx + dir;
    if (swap < 0 || swap >= next.length) return;
    [next[idx], next[swap]] = [next[swap], next[idx]];
    onChange(next);
  };

  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx));

  const add = (product: ProductDoc) => {
    onChange([...items, product]);
    setSearch('');
    setOpen(false);
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-sm text-foreground">{label}</h4>
        <span className="text-xs text-muted-foreground">{items.length} icons</span>
      </div>

      {/* Assigned items */}
      <div className="space-y-1.5">
        {items.map((item, idx) => (
          <div key={item._id} className="flex items-center gap-2 rounded-lg border border-border/60 bg-background px-2 py-1.5">
            {/* Icon */}
            <div className="h-8 w-8 rounded-lg border border-border bg-card overflow-hidden flex items-center justify-center shrink-0">
              {item.iconUrl ? (
                <Image src={item.iconUrl} alt={item.name} width={32} height={32} unoptimized className="object-contain p-0.5" />
              ) : (
                <div className="h-full w-full rounded-lg" style={{ backgroundColor: `#${item.color}` }} />
              )}
            </div>

            <span className="flex-1 text-sm font-medium truncate">{item.name}</span>

            {/* Reorder, Edit, Delete */}
            <div className="flex gap-0.5 shrink-0">
              <button onClick={() => move(idx, -1)} disabled={idx === 0} className="h-6 w-6 flex items-center justify-center rounded hover:bg-muted disabled:opacity-30" title="Move Up">
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => move(idx, 1)} disabled={idx === items.length - 1} className="h-6 w-6 flex items-center justify-center rounded hover:bg-muted disabled:opacity-30" title="Move Down">
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => onEditProduct(item)} className="h-6 w-6 flex items-center justify-center rounded hover:bg-primary/10 hover:text-primary" title="Edit Product Details">
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => onDeleteProduct(item._id, item.name)} className="h-6 w-6 flex items-center justify-center rounded hover:bg-destructive/10 hover:text-destructive" title="Delete Product completely">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => remove(idx)} className="h-6 w-6 flex items-center justify-center rounded hover:bg-muted hover:text-foreground border border-transparent hover:border-border" title="Remove from Ring">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-4">No icons assigned yet.</p>
        )}
      </div>

      {/* Add picker */}
      {open ? (
        <div className="space-y-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input className="pl-8 h-8 text-sm" placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} autoFocus />
          </div>
          <div className="max-h-48 overflow-y-auto rounded-lg border border-border bg-background divide-y divide-border/50">
            {available.slice(0, 30).map((p) => (
              <button
                key={p._id}
                onClick={() => add(p)}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted transition-colors"
              >
                <div className="h-6 w-6 rounded shrink-0 overflow-hidden border border-border">
                  {p.iconUrl
                    ? <Image src={p.iconUrl} alt={p.name} width={24} height={24} unoptimized className="object-contain" />
                    : <div className="h-full w-full" style={{ backgroundColor: `#${p.color}` }} />}
                </div>
                <span className="truncate font-medium">{p.name}</span>
                <span className="ml-auto text-xs text-muted-foreground shrink-0">{p.category}</span>
              </button>
            ))}
            {available.length === 0 && <p className="px-3 py-4 text-xs text-muted-foreground text-center">No products available.</p>}
          </div>
          <button onClick={() => { setOpen(false); setSearch(''); }} className="text-xs text-muted-foreground hover:text-foreground">Cancel</button>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border/60 py-2 text-xs text-muted-foreground hover:border-primary/40 hover:text-foreground transition-colors"
        >
          <Plus className="h-3.5 w-3.5" /> Add to {label}
        </button>
      )}
    </div>
  );
}

// ─── Main Orbit Tab ────────────────────────────────────────────────────────────

interface OrbitTabProps {
  orbitInner:  ProductDoc[];
  orbitOuter:  ProductDoc[];
  allProducts: ProductDoc[];
  onChange:    (inner: ProductDoc[], outer: ProductDoc[]) => void;
  onEditProduct: (product: ProductDoc) => void;
  onDeleteProduct: (id: string, name: string) => void;
}

export function OrbitTab({ orbitInner, orbitOuter, allProducts, onChange, onEditProduct, onDeleteProduct }: OrbitTabProps) {
  const handleInner = useCallback((items: ProductDoc[]) => onChange(items, orbitOuter), [orbitOuter, onChange]);
  const handleOuter = useCallback((items: ProductDoc[]) => onChange(orbitInner, items), [orbitInner, onChange]);

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <RingEditor label="Inner Ring" items={orbitInner} onChange={handleInner} allProducts={allProducts} onEditProduct={onEditProduct} onDeleteProduct={onDeleteProduct} />
      <RingEditor label="Outer Ring" items={orbitOuter} onChange={handleOuter} allProducts={allProducts} onEditProduct={onEditProduct} onDeleteProduct={onDeleteProduct} />
    </div>
  );
}
