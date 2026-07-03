'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import type { ProductDoc } from './product-library-tab';

const CATEGORIES = [
  'AI', 'Professional', 'Creative', 'Developer', 'Productivity',
  'Marketing', 'Credits', 'Product/Marketing', 'Business/Operations', 'OTT',
];

interface EditProductModalProps {
  product:  ProductDoc | null;
  open:     boolean;
  onClose:  () => void;
  onUpdated: (product: ProductDoc) => void;
}

export function EditProductModal({ product, open, onClose, onUpdated }: EditProductModalProps) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    color: '000000',
    category: '',
    domain: '',
  });

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        slug: product.slug || '',
        color: product.color || '000000',
        category: product.category || '',
        domain: product.domain || '',
      });
    }
  }, [product, open]);

  function handleField(key: string, val: string) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    if (!form.name || !form.slug || !form.category) {
      toast.error('Name, slug, and category are required.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/homepage/products/${product._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update product');

      toast.success(`"${form.name}" updated successfully.`);
      onUpdated(data.product);
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error updating product');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Product Details</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="ep-name">Product Name *</Label>
            <Input
              id="ep-name"
              value={form.name}
              onChange={(e) => handleField('name', e.target.value)}
              placeholder="e.g. ChatGPT Plus"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ep-slug">
              Slug *
              <span className="ml-1.5 text-xs text-muted-foreground">(simpleicons slug or custom)</span>
            </Label>
            <Input
              id="ep-slug"
              value={form.slug}
              onChange={(e) => handleField('slug', e.target.value.toLowerCase())}
              placeholder="e.g. openai"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ep-color">Brand Color</Label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={`#${form.color}`}
                  onChange={(e) => handleField('color', e.target.value.replace('#', ''))}
                  className="h-9 w-10 cursor-pointer rounded border border-border bg-transparent p-0.5"
                />
                <Input
                  id="ep-color"
                  value={form.color}
                  onChange={(e) => handleField('color', e.target.value.replace('#', ''))}
                  placeholder="10A37F"
                  className="font-mono text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Select onValueChange={(v) => handleField('category', v)} value={form.category}>
                <SelectTrigger id="ep-category">
                  <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ep-domain">
              Domain
              <span className="ml-1.5 text-xs text-muted-foreground">(for favicon fallback)</span>
            </Label>
            <Input
              id="ep-domain"
              value={form.domain}
              onChange={(e) => handleField('domain', e.target.value)}
              placeholder="e.g. openai.com"
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>
              <X className="h-4 w-4 mr-1.5" /> Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
