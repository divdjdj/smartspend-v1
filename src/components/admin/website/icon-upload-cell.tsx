'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { Upload, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface IconUploadCellProps {
  productId:   string;
  currentUrl?: string;
  name:        string;
  /** Called after a successful upload with the new Cloudinary URL */
  onUploaded?: (iconUrl: string) => void;
  /** Called after a successful delete */
  onDeleted?:  () => void;
}

export function IconUploadCell({ productId, currentUrl, name, onUploaded, onDeleted }: IconUploadCellProps) {
  const inputRef             = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [preview,   setPreview]   = useState<string | undefined>(currentUrl);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Local preview
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);

    try {
      const form = new FormData();
      form.append('icon', file);

      const res  = await fetch(`/api/admin/homepage/products/${productId}`, { method: 'POST', body: form });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Upload failed');

      setPreview(data.iconUrl);
      onUploaded?.(data.iconUrl);
      toast.success(`Icon updated for ${name}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
      setPreview(currentUrl); // revert preview
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  async function handleDelete() {
    setUploading(true);
    try {
      const res  = await fetch(`/api/admin/homepage/products/${productId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deleteIcon: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');

      setPreview(undefined);
      onDeleted?.();
      toast.success('Icon removed');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="relative group flex h-14 w-14 shrink-0 items-center justify-center">
      {/* Icon preview or placeholder */}
      <div
        onClick={() => !uploading && inputRef.current?.click()}
        className="h-12 w-12 rounded-xl border border-border bg-card shadow-sm overflow-hidden cursor-pointer flex items-center justify-center hover:border-primary/40 transition-colors"
        title="Click to upload icon"
      >
        {uploading ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : preview ? (
          <Image
            src={preview}
            alt={name}
            width={48}
            height={48}
            unoptimized
            className="h-full w-full object-contain p-1"
          />
        ) : (
          <Upload className="h-5 w-5 text-muted-foreground" />
        )}
      </div>

      {/* Delete button — only show when there's an icon */}
      {preview && !uploading && (
        <button
          onClick={handleDelete}
          className="absolute -top-1.5 -right-1.5 hidden group-hover:flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-sm"
          title="Remove icon"
        >
          <X className="h-3 w-3" />
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
