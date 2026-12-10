import React, { useRef, useState } from 'react';
import { UploadCloud, X } from 'lucide-react';
import { ItemCategory, ListingMode } from '../types';

export interface VendorProductFormData {
  title: string;
  description: string;
  category: ItemCategory;
  listingMode: ListingMode;
  price: number;
  stock: number;
  images: string[];
}

interface VendorProductFormProps {
  initialValues?: Partial<VendorProductFormData>;
  onSubmit: (data: VendorProductFormData) => Promise<void> | void;
  submitLabel?: string;
}

export const VendorProductForm: React.FC<VendorProductFormProps> = ({
  initialValues,
  onSubmit,
  submitLabel = 'Save Listing'
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(initialValues?.title || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [category, setCategory] = useState<ItemCategory>(
    initialValues?.category || 'Fresh Home Bakes & Meals'
  );
  const [listingMode, setListingMode] = useState<ListingMode>(initialValues?.listingMode || 'sell');
  const [price, setPrice] = useState(String(initialValues?.price ?? 250));
  const [stock, setStock] = useState(String(initialValues?.stock ?? 1));
  const [images, setImages] = useState<string[]>(initialValues?.images || []);
  const [dragging, setDragging] = useState(false);

  const readFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files)
      .slice(0, 5)
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setImages((prev) => [...prev, reader.result as string].slice(0, 5));
          }
        };
        reader.readAsDataURL(file);
      });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      category,
      listingMode,
      price: listingMode === 'giveaway' ? 0 : Number(price) || 0,
      stock: Math.max(0, Number(stock) || 1),
      images
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Listing title"
          className="text-xs px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as ItemCategory)}
          className="text-xs px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-semibold"
        >
          <option value="Fresh Home Bakes & Meals">Fresh Home Bakes & Meals</option>
          <option value="Pre-loved Electronics">Pre-loved Electronics</option>
          <option value="Home & Furniture">Home & Furniture</option>
          <option value="Garden & Plants">Garden & Plants</option>
          <option value="Tools & Utilities">Tools & Utilities</option>
        </select>
      </div>

      <textarea
        rows={3}
        required
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Describe condition, freshness, or pickup details..."
        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800"
      />

      <div className="grid grid-cols-3 gap-3">
        <select
          value={listingMode}
          onChange={(e) => setListingMode(e.target.value as ListingMode)}
          className="text-xs px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-semibold"
        >
          <option value="sell">Fixed Price</option>
          <option value="rent">Rental</option>
          <option value="giveaway">Free Giveaway</option>
        </select>
        <input
          type="number"
          min={0}
          disabled={listingMode === 'giveaway'}
          value={listingMode === 'giveaway' ? '0' : price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price (₹)"
          className="text-xs px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800"
        />
        <input
          type="number"
          min={0}
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          placeholder="Stock qty"
          className="text-xs px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800"
        />
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          readFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`rounded-2xl border-2 border-dashed p-5 text-center cursor-pointer transition ${
          dragging
            ? 'border-teal-500 bg-teal-50/60 dark:bg-teal-950/30'
            : 'border-zinc-300 dark:border-zinc-700 hover:border-teal-500'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => readFiles(e.target.files)}
        />
        <UploadCloud className="w-6 h-6 text-teal-600 mx-auto mb-1.5" />
        <p className="text-xs font-bold text-zinc-700 dark:text-zinc-200">
          Drag & drop product photos or click to browse
        </p>
      </div>

      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((src, idx) => (
            <div
              key={idx}
              className="relative w-16 h-16 rounded-xl overflow-hidden border border-zinc-200"
            >
              <img
                src={src}
                alt={`Upload preview ${idx + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-black/70 text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="submit"
        className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black transition"
      >
        {submitLabel}
      </button>
    </form>
  );
};
