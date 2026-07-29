'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Star, ShoppingCart, CheckCircle, Eye, Zap } from 'lucide-react';
import { useCartStore } from '@/lib/store/cart';
import { cn } from '@/lib/utils';

interface ProductVariant {
  _id: string;
  sku: string;
  price: number;
  stock: number;
  images?: string[];
}

interface ProductCardProps {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  images: string[];
  variants: ProductVariant[];
  ratingsAverage: number;
  ratingsCount: number;
  categoryName?: string;
}

export default function ProductCard({
  _id, name, slug, brand, images, variants, ratingsAverage, ratingsCount, categoryName,
}: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const cartItems = useCartStore((s) => s.items);
  const [adding, setAdding] = useState(false);

  const defaultVariant = variants?.[0];
  const price = defaultVariant?.price ?? 0;
  const stock = defaultVariant?.stock ?? 0;
  const isInCart = cartItems.some((item) => item.productId === _id);

  const imageUrl = images?.[0] ?? '';
  const isValidImage = imageUrl.startsWith('http') || imageUrl.startsWith('/');

  // Price range
  const prices = variants?.map((v) => v.price) ?? [];
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const hasPriceRange = prices.length > 1 && minPrice !== maxPrice;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!defaultVariant || stock === 0 || adding) return;
    setAdding(true);
    addItem({
      id: `${_id}-${defaultVariant._id}`,
      productId: _id,
      name,
      slug,
      sku: defaultVariant.sku,
      price,
      image: imageUrl,
      stock,
      variantId: defaultVariant._id,
    });
    setTimeout(() => setAdding(false), 1500);
  };

  return (
    <Link
      href={`/products/${slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-zinc-200/60 dark:border-zinc-800/80 dark:bg-zinc-900 dark:hover:border-violet-800/40 dark:hover:shadow-zinc-900/80"
    >
      {/* Image Container */}
      <div className="relative overflow-hidden bg-zinc-50 dark:bg-zinc-800">
        <div className="aspect-[4/3] w-full">
          {isValidImage ? (
            <img
              src={imageUrl}
              alt={name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://placehold.co/400x300/f4f4f5/a1a1aa?text=${encodeURIComponent(brand)}`;
              }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-5xl">🛍️</div>
          )}
        </div>

        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Quick View button on hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-300 group-hover:opacity-100">
          <span className="flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-1.5 text-xs font-semibold text-zinc-900 shadow-md backdrop-blur-sm dark:bg-zinc-900/90 dark:text-white">
            <Eye className="h-3.5 w-3.5" /> View Details
          </span>
        </div>

        {/* Top badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {categoryName && (
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-700 backdrop-blur-sm dark:bg-zinc-900/90 dark:text-zinc-300">
              {categoryName}
            </span>
          )}
          {stock > 0 && stock <= 5 && (
            <span className="flex items-center gap-1 rounded-full bg-orange-500/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
              <Zap className="h-2.5 w-2.5" /> Only {stock} left
            </span>
          )}
        </div>

        {/* Out of stock overlay */}
        {stock === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-[2px] dark:bg-zinc-900/70">
            <span className="rounded-full border border-zinc-300 bg-white px-4 py-1.5 text-sm font-semibold text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-1.5">
          {/* Brand */}
          <p className="text-[10px] font-bold uppercase tracking-widest text-violet-500 dark:text-violet-400">
            {brand}
          </p>
          {/* Name */}
          <h3 className="line-clamp-2 text-[13px] font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-zinc-700 dark:text-white dark:group-hover:text-zinc-200">
            {name}
          </h3>
          {/* Ratings */}
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    'h-3 w-3',
                    i < Math.floor(ratingsAverage)
                      ? 'fill-amber-400 text-amber-400'
                      : i < ratingsAverage
                      ? 'fill-amber-200 text-amber-400'
                      : 'fill-zinc-100 text-zinc-300 dark:fill-zinc-700 dark:text-zinc-700'
                  )}
                />
              ))}
            </div>
            <span className="text-[11px] text-zinc-400">
              {ratingsAverage.toFixed(1)} <span className="text-zinc-300 dark:text-zinc-600">({ratingsCount})</span>
            </span>
          </div>
        </div>

        {/* Price + CTA */}
        <div className="mt-3 flex items-center justify-between">
          <div>
            {hasPriceRange ? (
              <div>
                <span className="text-xs text-zinc-400">From </span>
                <span className="text-base font-extrabold text-zinc-900 dark:text-white">${minPrice.toFixed(0)}</span>
              </div>
            ) : (
              <span className="text-base font-extrabold text-zinc-900 dark:text-white">
                ${price.toFixed(2)}
              </span>
            )}
            {variants.length > 1 && (
              <p className="text-[10px] text-zinc-400">{variants.length} variants</p>
            )}
          </div>

          <button
            id={`add-to-cart-${_id}`}
            onClick={handleAddToCart}
            disabled={stock === 0}
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-300',
              isInCart || adding
                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                : stock === 0
                ? 'cursor-not-allowed bg-zinc-100 text-zinc-300 dark:bg-zinc-800 dark:text-zinc-600'
                : 'bg-zinc-900 text-white shadow-sm hover:bg-violet-600 hover:shadow-md hover:shadow-violet-500/30 dark:bg-white dark:text-zinc-900 dark:hover:bg-violet-600 dark:hover:text-white'
            )}
            title={isInCart ? 'In Cart' : 'Add to Cart'}
          >
            {isInCart || adding ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <ShoppingCart className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </Link>
  );
}
