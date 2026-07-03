'use client';

import { useState } from 'react';
import { ChevronUp, ChevronDown, Plus, X, Search, Trash2, Pencil } from 'lucide-react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { ProductDoc } from './product-library-tab';

export interface ServiceCategory {
  title: string;
  tools: ProductDoc[];
}

interface ServicesCategoryEditorProps {
  catIdx:      number;
  category:    ServiceCategory;
  allProducts: ProductDoc[];
  onChange:    (cat: ServiceCategory) => void;
  onDelete:    () => void;
  onEditProduct: (product: ProductDoc) => void;
  onDeleteProduct: (id: string, name: string) => void;
}

function ServicesCategoryEditor({ catIdx, category, allProducts, onChange, onDelete, onEditProduct, onDeleteProduct }: ServicesCategoryEditorProps) {
  const [search, setSearch] = useState('');
  const [open,   setOpen]   = useState(false);
  const [editTitle, setEditTitle] = useState(false);
  const [titleVal,  setTitleVal]  = useState(category.title);

  const available = allProducts.filter(
    (p) => !category.tools.some((t) => t._id === p._id) &&
      (!search || p.name.toLowerCase().includes(search.toLowerCase()))
  );

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...category.tools];
    const swap = idx + dir;
    if (swap < 0 || swap >= next.length) return;
    [next[idx], next[swap]] = [next[swap], next[idx]];
    onChange({ ...category, tools: next });
  };

  const remove = (idx: number) => {
    onChange({ ...category, tools: category.tools.filter((_, i) => i !== idx) });
  };

  const add = (product: ProductDoc) => {
    onChange({ ...category, tools: [...category.tools, product] });
    setSearch('');
    setOpen(false);
  };

  const saveTitle = () => {
    onChange({ ...category, title: titleVal.trim() || category.title });
    setEditTitle(false);
  };

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Category header */}
      <div className="flex items-center gap-3 border-b border-border/60 bg-muted/30 px-4 py-3">
        <span className="text-xs font-bold text-muted-foreground w-5 shrink-0">{catIdx + 1}</span>
        {editTitle ? (
          <input
            className="flex-1 rounded border border-border bg-background px-2 py-1 text-sm font-semibold"
            value={titleVal}
            onChange={(e) => setTitleVal(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={(e) => { if (e.key === 'Enter') saveTitle(); if (e.key === 'Escape') setEditTitle(false); }}
            autoFocus
          />
        ) : (
          <button
            onClick={() => setEditTitle(true)}
            className="flex-1 text-left text-sm font-bold text-foreground hover:text-primary"
            title="Click to rename"
          >
            {category.title}
          </button>
        )}
        <span className="text-xs text-muted-foreground shrink-0">{category.tools.length} tools</span>
        <button onClick={onDelete} className="h-7 w-7 flex items-center justify-center rounded hover:bg-destructive/10 hover:text-destructive shrink-0">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Tools list */}
      <div className="divide-y divide-border/40">
        {category.tools.map((tool, idx) => (
          <div key={tool._id} className="flex items-center gap-3 px-4 py-2.5">
            <div className="h-7 w-7 rounded border border-border bg-white overflow-hidden flex items-center justify-center shrink-0">
              {tool.iconUrl
                ? <Image src={tool.iconUrl} alt={tool.name} width={28} height={28} unoptimized className="object-contain p-0.5" />
                : tool.domain
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={`https://www.google.com/s2/favicons?domain=${tool.domain}&sz=64`} alt={tool.name} className="h-5 w-5 object-contain" />
                  : <div className="h-full w-full" style={{ backgroundColor: `#${tool.color}` }} />}
            </div>
            <span className="flex-1 text-sm font-medium truncate">{tool.name}</span>
            <span className="text-xs text-muted-foreground shrink-0">{tool.category}</span>
            <div className="flex gap-0.5 shrink-0">
              <button onClick={() => move(idx, -1)} disabled={idx === 0} className="h-6 w-6 flex items-center justify-center rounded hover:bg-muted disabled:opacity-30" title="Move Up">
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => move(idx, 1)} disabled={idx === category.tools.length - 1} className="h-6 w-6 flex items-center justify-center rounded hover:bg-muted disabled:opacity-30" title="Move Down">
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => onEditProduct(tool)} className="h-6 w-6 flex items-center justify-center rounded hover:bg-primary/10 hover:text-primary" title="Edit Product Details">
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => onDeleteProduct(tool._id, tool.name)} className="h-6 w-6 flex items-center justify-center rounded hover:bg-destructive/10 hover:text-destructive" title="Delete Product completely">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => remove(idx)} className="h-6 w-6 flex items-center justify-center rounded hover:bg-muted hover:text-foreground border border-transparent hover:border-border" title="Remove from Category">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}

        {category.tools.length === 0 && (
          <p className="px-4 py-4 text-xs text-muted-foreground">No tools in this category yet.</p>
        )}
      </div>

      {/* Add tool */}
      <div className="px-4 pb-3 pt-2">
        {open ? (
          <div className="space-y-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input className="pl-8 h-8 text-sm" placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} autoFocus />
            </div>
            <div className="max-h-44 overflow-y-auto rounded border border-border bg-background divide-y divide-border/40">
              {available.slice(0, 30).map((p) => (
                <button key={p._id} onClick={() => add(p)} className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted text-left">
                  <span className="flex-1 font-medium truncate">{p.name}</span>
                  <span className="text-xs text-muted-foreground shrink-0">{p.category}</span>
                </button>
              ))}
              {available.length === 0 && <p className="px-3 py-3 text-xs text-muted-foreground text-center">No more products.</p>}
            </div>
            <button onClick={() => { setOpen(false); setSearch(''); }} className="text-xs text-muted-foreground hover:text-foreground">Cancel</button>
          </div>
        ) : (
          <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary">
            <Plus className="h-3.5 w-3.5" /> Add tool
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main Services Tab ─────────────────────────────────────────────────────────

interface ServicesTabProps {
  categories:  ServiceCategory[];
  allProducts: ProductDoc[];
  onChange:    (categories: ServiceCategory[]) => void;
  onEditProduct: (product: ProductDoc) => void;
  onDeleteProduct: (id: string, name: string) => void;
}

export function ServicesTab({ categories, allProducts, onChange, onEditProduct, onDeleteProduct }: ServicesTabProps) {
  const [newTitle, setNewTitle] = useState('');

  const addCategory = () => {
    const title = newTitle.trim();
    if (!title) return;
    onChange([...categories, { title, tools: [] }]);
    setNewTitle('');
  };

  const updateCategory = (idx: number, cat: ServiceCategory) => {
    const next = [...categories];
    next[idx]  = cat;
    onChange(next);
  };

  const deleteCategory = (idx: number) => {
    if (!confirm(`Delete category "${categories[idx].title}"?`)) return;
    onChange(categories.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {categories.length} categories · {categories.reduce((sum, c) => sum + c.tools.length, 0)} total tools
      </p>

      {categories.map((cat, idx) => (
        <ServicesCategoryEditor
          key={`${cat.title}-${idx}`}
          catIdx={idx}
          category={cat}
          allProducts={allProducts}
          onChange={(c) => updateCategory(idx, c)}
          onDelete={() => deleteCategory(idx)}
          onEditProduct={onEditProduct}
          onDeleteProduct={onDeleteProduct}
        />
      ))}

      {/* Add new category */}
      <div className="flex gap-2">
        <Input
          placeholder="New category title…"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') addCategory(); }}
          className="flex-1"
        />
        <Button variant="outline" onClick={addCategory} disabled={!newTitle.trim()}>
          <Plus className="h-4 w-4 mr-1.5" /> Add Category
        </Button>
      </div>
    </div>
  );
}
