'use client';

import { useState } from 'react';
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

const CATEGORIES = [
  'AI', 'Professional', 'Creative', 'Developer', 'Productivity',
  'Marketing', 'Credits', 'Product/Marketing', 'Business/Operations', 'OTT',
];

interface AddProductModalProps {
  open:     boolean;
  onClose:  () => void;
  /** Called after a product is successfully created, with the new product object */
  onCreated: (product: Record<string, unknown>) => void;
}

export function AddProductModal({ open, onClose, onCreated }: AddProductModalProps) {
  const [saving, setSaving]     = useState(false);
  const [form,   setForm]       = useState({
    name:     '',
    slug:     '',
    color:    '000000',
    category: '',
    domain:   '',
  });

  function handleField(key: string, val: string) {
    setForm((prev) => ({ ...prev, [key]: val }));
    // Auto-derive slug from name if slug is empty
    if (key === 'name' && !form.slug) {
      const autoSlug = val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      setForm((prev) => ({ ...prev, name: val, slug: autoSlug }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.slug || !form.category) {
      toast.error('Name, slug, and category are required.');
      return;
    }

    setSaving(true);
    try {
      const res  = await fetch('/api/admin/homepage/products', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create product');

      toast.success(`"${form.name}" added to the library.`);
      onCreated(data.product);
      setForm({ name: '', slug: '', color: '000000', category: '', domain: '' });
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error creating product');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Product / Icon</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="ap-name">Product Name *</Label>
            <Input
              id="ap-name"
              value={form.name}
              onChange={(e) => handleField('name', e.target.value)}
              placeholder="e.g. ChatGPT Plus"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ap-slug">
              Slug *
              <span className="ml-1.5 text-xs text-muted-foreground">(simpleicons slug or custom)</span>
            </Label>
            <Input
              id="ap-slug"
              value={form.slug}
              onChange={(e) => handleField('slug', e.target.value.toLowerCase())}
              placeholder="e.g. openai"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ap-color">Brand Color</Label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={`#${form.color}`}
                  onChange={(e) => handleField('color', e.target.value.replace('#', ''))}
                  className="h-9 w-10 cursor-pointer rounded border border-border bg-transparent p-0.5"
                />
                <Input
                  id="ap-color"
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
                <SelectTrigger id="ap-category">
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
            <Label htmlFor="ap-domain">
              Domain
              <span className="ml-1.5 text-xs text-muted-foreground">(for favicon fallback)</span>
            </Label>
            <Input
              id="ap-domain"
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
              Add Product
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
