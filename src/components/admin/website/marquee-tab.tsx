'use client';

import { useState } from 'react';
import { ChevronUp, ChevronDown, Plus, X, Search, Pencil, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import type { ProductDoc } from './product-library-tab';

interface MarqueeTabProps {
  items:       ProductDoc[];
  allProducts: ProductDoc[];
  onChange:    (items: ProductDoc[]) => void;
  onEditProduct: (product: ProductDoc) => void;
  onDeleteProduct: (id: string, name: string) => void;
}

export function MarqueeTab({ items, allProducts, onChange, onEditProduct, onDeleteProduct }: MarqueeTabProps) {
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
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {items.length} items in the marquee strip. These scroll horizontally on the homepage.
        </p>
      </div>

      {/* Compact list */}
      <div className="rounded-xl border border-border bg-card divide-y divide-border/40 overflow-hidden">
        {items.map((item, idx) => (
          <div key={item._id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/30 transition-colors">
            <span className="w-6 text-xs text-muted-foreground text-right shrink-0">{idx + 1}</span>

            <div className="h-8 w-8 rounded-lg border border-border bg-white overflow-hidden flex items-center justify-center shrink-0">
              {item.iconUrl ? (
                <Image src={item.iconUrl} alt={item.name} width={32} height={32} unoptimized className="object-contain p-1" />
              ) : item.domain ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`https://www.google.com/s2/favicons?domain=${item.domain}&sz=64`} alt={item.name} className="h-5 w-5 object-contain" />
              ) : (
                <div className="h-full w-full" style={{ backgroundColor: `#${item.color}` }} />
              )}
            </div>

            <span className="flex-1 text-sm font-medium truncate">{item.name}</span>
            <span className="text-xs text-muted-foreground shrink-0">{item.category}</span>

            {/* Reorder, Edit, Delete */}
            <div className="flex gap-0.5 shrink-0">
              <button onClick={() => move(idx, -1)} disabled={idx === 0} className="h-7 w-7 flex items-center justify-center rounded hover:bg-muted disabled:opacity-30" title="Move Up">
                <ChevronUp className="h-4 w-4" />
              </button>
              <button onClick={() => move(idx, 1)} disabled={idx === items.length - 1} className="h-7 w-7 flex items-center justify-center rounded hover:bg-muted disabled:opacity-30" title="Move Down">
                <ChevronDown className="h-4 w-4" />
              </button>
              <button onClick={() => onEditProduct(item)} className="h-7 w-7 flex items-center justify-center rounded hover:bg-primary/10 hover:text-primary" title="Edit Product Details">
                <Pencil className="h-4 w-4" />
              </button>
              <button onClick={() => onDeleteProduct(item._id, item.name)} className="h-7 w-7 flex items-center justify-center rounded hover:bg-destructive/10 hover:text-destructive" title="Delete Product completely">
                <Trash2 className="h-4 w-4" />
              </button>
              <button onClick={() => remove(idx)} className="h-7 w-7 flex items-center justify-center rounded hover:bg-muted hover:text-foreground border border-transparent hover:border-border" title="Remove from Marquee">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No items in the marquee yet.
          </div>
        )}
      </div>

      {/* Add picker */}
      {open ? (
        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search products to add…" value={search} onChange={(e) => setSearch(e.target.value)} autoFocus />
          </div>
          <div className="max-h-56 overflow-y-auto divide-y divide-border/40 rounded-lg border border-border bg-background">
            {available.slice(0, 40).map((p) => (
              <button
                key={p._id}
                onClick={() => add(p)}
                className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-muted transition-colors"
              >
                <div className="h-7 w-7 rounded shrink-0 border border-border overflow-hidden flex items-center justify-center bg-white">
                  {p.iconUrl
                    ? <Image src={p.iconUrl} alt={p.name} width={28} height={28} unoptimized className="object-contain p-0.5" />
                    : <div className="h-full w-full" style={{ backgroundColor: `#${p.color}` }} />}
                </div>
                <span className="flex-1 font-medium truncate">{p.name}</span>
                <span className="text-xs text-muted-foreground shrink-0">{p.category}</span>
              </button>
            ))}
            {available.length === 0 && <p className="px-3 py-4 text-xs text-muted-foreground text-center">No more products to add.</p>}
          </div>
          <button onClick={() => { setOpen(false); setSearch(''); }} className="text-xs text-muted-foreground hover:text-foreground">
            Cancel
          </button>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border py-3 text-sm text-muted-foreground hover:border-primary/40 hover:text-foreground transition-colors"
        >
          <Plus className="h-4 w-4" /> Add to Marquee
        </button>
      )}
    </div>
  );
}
