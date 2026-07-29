'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Star, ShoppingCart, Loader2, ChevronLeft, Check,
  Truck, ShieldCheck, RotateCcw, Package, ChevronRight,
  Zap, Heart, Share2
} from 'lucide-react';
import { useCartStore } from '@/lib/store/cart';
import { cn } from '@/lib/utils';

interface Variant {
  _id: string;
  sku: string;
  price: number;
  stock: number;
  images?: string[];
  attributes?: Record<string, string>;
}

interface Product {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  description: string;
  images: string[];
  variants: Variant[];
  ratingsAverage: number;
  ratingsCount: number;
  categoryId: { _id: string; name: string; slug: string };
  tags?: string[];
}

const MOCK_REVIEWS = [
  { name: 'Alex M.', rating: 5, date: 'Jun 2026', comment: 'Absolutely blown away by the quality. Fast shipping, great packaging — this is my new go-to shop!' },
  { name: 'Priya K.', rating: 4, date: 'May 2026', comment: 'Great product overall. Exactly as described, and it arrived two days early. Would definitely recommend.' },
  { name: 'Jordan T.', rating: 5, date: 'May 2026', comment: 'Premium feel from the moment I opened the box. Works perfectly. Couldn\'t be happier.' },
];

type Tab = 'description' | 'specs' | 'shipping' | 'reviews';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('description');
  const [wished, setWished] = useState(false);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/products/${slug}`)
      .then((res) => {
        if (res.status === 404) { setNotFound(true); return null; }
        return res.json();
      })
      .then((data) => {
        if (data?.product) {
          setProduct(data.product);
          setSelectedVariant(data.product.variants?.[0] ?? null);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAddToCart = () => {
    if (!product || !selectedVariant) return;
    addItem({
      id: `${product._id}-${selectedVariant._id}`,
      productId: product._id,
      name: product.name,
      slug: product.slug,
      sku: selectedVariant.sku,
      price: selectedVariant.price,
      image: product.images?.[0] ?? '',
      stock: selectedVariant.stock,
      variantId: selectedVariant._id,
    }, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const allImages = product
    ? [...(product.images || []), ...(selectedVariant?.images || [])].filter(Boolean)
    : [];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-200 border-t-violet-500 dark:border-zinc-800 dark:border-t-violet-400" />
          <p className="text-sm text-zinc-400">Loading product…</p>
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 text-center px-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-zinc-100 dark:bg-zinc-800">
          <Package className="h-10 w-10 text-zinc-300 dark:text-zinc-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Product Not Found</h2>
          <p className="mt-2 text-zinc-500">The product you&apos;re looking for doesn&apos;t exist or was removed.</p>
        </div>
        <Link href="/" className="rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200">
          Back to Store
        </Link>
      </div>
    );
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: 'description', label: 'Description' },
    { key: 'specs', label: 'Specifications' },
    { key: 'shipping', label: 'Shipping & Returns' },
    { key: 'reviews', label: `Reviews (${MOCK_REVIEWS.length})` },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-1.5 text-xs text-zinc-400">
        <Link href="/" className="hover:text-violet-500 transition">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        {product.categoryId && (
          <>
            <Link href={`/?category=${product.categoryId.slug}`} className="hover:text-violet-500 transition">
              {product.categoryId.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
          </>
        )}
        <span className="max-w-[200px] truncate text-zinc-700 dark:text-zinc-300">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {/* ─── Image Gallery ─── */}
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="aspect-square">
              {allImages.length > 0 && (allImages[selectedImageIndex]?.startsWith('http') || allImages[selectedImageIndex]?.startsWith('/')) ? (
                <img
                  src={allImages[selectedImageIndex]}
                  alt={product.name}
                  className="h-full w-full object-cover transition-all duration-500"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://placehold.co/600x600/f4f4f5/a1a1aa?text=${encodeURIComponent(product.brand)}`;
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-7xl">🛍️</div>
              )}
            </div>
            {/* Navigation arrows */}
            {allImages.length > 1 && (
              <>
                <button
                  onClick={() => setSelectedImageIndex((i) => Math.max(0, i - 1))}
                  className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-zinc-700 shadow-md backdrop-blur-sm transition hover:bg-white dark:bg-zinc-900/80 dark:text-white dark:hover:bg-zinc-900"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setSelectedImageIndex((i) => Math.min(allImages.length - 1, i + 1))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-zinc-700 shadow-md backdrop-blur-sm transition hover:bg-white dark:bg-zinc-900/80 dark:text-white dark:hover:bg-zinc-900"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
          {/* Thumbnails */}
          {allImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {allImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImageIndex(i)}
                  className={cn(
                    'h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200',
                    selectedImageIndex === i
                      ? 'border-violet-500 shadow-md shadow-violet-500/20 scale-105'
                      : 'border-zinc-200 opacity-60 hover:opacity-100 dark:border-zinc-700'
                  )}
                >
                  {(img.startsWith('http') || img.startsWith('/')) ? (
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-zinc-100 text-xl dark:bg-zinc-800">🛍️</div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ─── Product Info ─── */}
        <div className="flex flex-col gap-6">
          {/* Brand + Category + Actions */}
          <div className="flex items-start justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold uppercase tracking-widest text-violet-600 dark:bg-violet-950/30 dark:text-violet-400">
                {product.brand}
              </span>
              {product.categoryId && (
                <Link
                  href={`/?category=${product.categoryId.slug}`}
                  className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                >
                  {product.categoryId.name}
                </Link>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setWished((w) => !w)}
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-full border transition',
                  wished
                    ? 'border-red-200 bg-red-50 text-red-500 dark:border-red-900/30 dark:bg-red-950/20'
                    : 'border-zinc-200 text-zinc-400 hover:border-red-200 hover:text-red-400 dark:border-zinc-800'
                )}
              >
                <Heart className={cn('h-4 w-4', wished && 'fill-red-500')} />
              </button>
              <button className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-zinc-400 transition hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700">
                <Share2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Name + Rating */}
          <div>
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              {product.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      'h-4 w-4',
                      i < Math.round(product.ratingsAverage)
                        ? 'fill-amber-400 text-amber-400'
                        : 'fill-zinc-100 text-zinc-300 dark:fill-zinc-800 dark:text-zinc-700'
                    )}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                {product.ratingsAverage.toFixed(1)}
              </span>
              <span className="text-sm text-zinc-400">({product.ratingsCount} reviews)</span>
            </div>
          </div>

          {/* Price Box */}
          <div className="rounded-2xl border border-zinc-100 bg-gradient-to-br from-zinc-50 to-white p-5 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-900">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-extrabold text-zinc-900 dark:text-white">
                ${selectedVariant?.price.toFixed(2)}
              </span>
              {(selectedVariant?.price ?? 0) > 100 && (
                <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-600 dark:bg-violet-950/30 dark:text-violet-400">
                  Premium Pick
                </span>
              )}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <div className={cn(
                'h-2 w-2 rounded-full',
                (selectedVariant?.stock ?? 0) > 10
                  ? 'bg-emerald-500'
                  : (selectedVariant?.stock ?? 0) > 0
                  ? 'bg-orange-500'
                  : 'bg-red-500'
              )} />
              <p className={cn(
                'text-sm font-semibold',
                (selectedVariant?.stock ?? 0) > 10
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : (selectedVariant?.stock ?? 0) > 0
                  ? 'text-orange-600 dark:text-orange-400'
                  : 'text-red-600 dark:text-red-400'
              )}>
                {(selectedVariant?.stock ?? 0) > 10
                  ? 'In Stock — ships in 1-2 days'
                  : (selectedVariant?.stock ?? 0) > 0
                  ? `Only ${selectedVariant?.stock} left — order soon!`
                  : 'Out of Stock'}
              </p>
            </div>
          </div>

          {/* Variant Selection */}
          {product.variants.length > 1 && (
            <div>
              <p className="mb-2.5 text-sm font-bold text-zinc-800 dark:text-zinc-200">
                Select Variant
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v._id}
                    onClick={() => { setSelectedVariant(v); setQty(1); }}
                    disabled={v.stock === 0}
                    className={cn(
                      'rounded-xl border px-4 py-2 text-xs font-semibold transition-all duration-200',
                      selectedVariant?._id === v._id
                        ? 'border-violet-500 bg-violet-50 text-violet-700 shadow-md shadow-violet-500/10 dark:border-violet-400 dark:bg-violet-950/30 dark:text-violet-300'
                        : 'border-zinc-200 text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-500',
                      v.stock === 0 && 'cursor-not-allowed opacity-35 line-through'
                    )}
                  >
                    {v.attributes
                      ? Object.values(v.attributes).join(' · ')
                      : v.sku}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Qty + Add to Cart */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-11 w-11 items-center justify-center text-zinc-600 hover:bg-zinc-50 transition dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                −
              </button>
              <span className="flex h-11 w-11 items-center justify-center text-sm font-bold text-zinc-900 dark:text-white">
                {qty}
              </span>
              <button
                onClick={() => setQty((q) => Math.min(selectedVariant?.stock ?? 1, q + 1))}
                className="flex h-11 w-11 items-center justify-center text-zinc-600 hover:bg-zinc-50 transition dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                +
              </button>
            </div>

            <button
              id="add-to-cart-detail"
              onClick={handleAddToCart}
              disabled={(selectedVariant?.stock ?? 0) === 0}
              className={cn(
                'flex flex-1 min-w-[180px] items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all duration-300',
                added
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                  : (selectedVariant?.stock ?? 0) === 0
                  ? 'cursor-not-allowed bg-zinc-200 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-600'
                  : 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.01]'
              )}
            >
              {added ? (
                <><Check className="h-4 w-4" /> Added to Cart!</>
              ) : (
                <><ShoppingCart className="h-4 w-4" /> Add to Cart · ${((selectedVariant?.price ?? 0) * qty).toFixed(2)}</>
              )}
            </button>
          </div>

          {added && (
            <Link href="/cart" className="text-center text-sm font-semibold text-violet-600 hover:underline dark:text-violet-400">
              View Cart & Checkout →
            </Link>
          )}

          {/* Delivery Perks */}
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { icon: Truck, label: 'Free Shipping', sub: 'Orders over $50' },
              { icon: ShieldCheck, label: 'Secure Pay', sub: 'SSL encrypted' },
              { icon: RotateCcw, label: 'Free Returns', sub: '30-day policy' },
            ].map(({ icon: Icon, label, sub }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-1.5 rounded-2xl border border-zinc-100 bg-zinc-50/50 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900/40"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-950/30">
                  <Icon className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                </div>
                <p className="text-[11px] font-bold text-zinc-800 dark:text-zinc-200">{label}</p>
                <p className="text-[10px] text-zinc-400">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Tabs ─── */}
      <div className="mt-16">
        <div className="flex overflow-x-auto border-b border-zinc-200 dark:border-zinc-800">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'whitespace-nowrap px-5 py-3 text-sm font-semibold transition-all',
                activeTab === tab.key
                  ? 'border-b-2 border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="py-8">
          {activeTab === 'description' && (
            <div className="prose prose-zinc dark:prose-invert max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              <p>{product.description}</p>
              {product.tags && product.tags.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {product.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="max-w-2xl overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800">
              {selectedVariant?.attributes && Object.keys(selectedVariant.attributes).length > 0 ? (
                Object.entries(selectedVariant.attributes).map(([key, val], i) => (
                  <div
                    key={key}
                    className={cn(
                      'flex items-center gap-4 px-5 py-3.5 text-sm',
                      i % 2 === 0 ? 'bg-zinc-50 dark:bg-zinc-900/60' : 'bg-white dark:bg-zinc-900'
                    )}
                  >
                    <span className="w-40 shrink-0 font-semibold text-zinc-700 dark:text-zinc-300">{key}</span>
                    <span className="text-zinc-600 dark:text-zinc-400">{val}</span>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-sm text-zinc-400">
                  No specification data available for this variant.
                </div>
              )}
              <div className="flex items-center gap-4 px-5 py-3.5 text-sm bg-zinc-50 dark:bg-zinc-900/60">
                <span className="w-40 shrink-0 font-semibold text-zinc-700 dark:text-zinc-300">SKU</span>
                <span className="text-zinc-600 dark:text-zinc-400">{selectedVariant?.sku}</span>
              </div>
              <div className="flex items-center gap-4 px-5 py-3.5 text-sm bg-white dark:bg-zinc-900">
                <span className="w-40 shrink-0 font-semibold text-zinc-700 dark:text-zinc-300">Brand</span>
                <span className="text-zinc-600 dark:text-zinc-400">{product.brand}</span>
              </div>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="max-w-2xl space-y-4">
              {[
                { icon: Truck, title: 'Standard Shipping', body: 'Free on orders over $50. Delivered in 3–5 business days.' },
                { icon: Zap, title: 'Express Shipping', body: 'Available at checkout. Delivered in 1–2 business days for $9.99.' },
                { icon: RotateCcw, title: '30-Day Returns', body: 'Not satisfied? Return within 30 days for a full refund. No questions asked.' },
                { icon: ShieldCheck, title: 'Warranty', body: 'All products come with a minimum 1-year manufacturer warranty.' },
              ].map(({ icon: Icon, title, body }) => (
                <div key={title} className="flex gap-4 rounded-2xl border border-zinc-100 p-5 dark:border-zinc-800">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-950/30">
                    <Icon className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                  </div>
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-white text-sm">{title}</p>
                    <p className="mt-1 text-sm text-zinc-500">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="max-w-2xl space-y-4">
              {/* Avg summary */}
              <div className="flex items-center gap-5 rounded-2xl border border-zinc-100 p-5 dark:border-zinc-800">
                <div className="text-center">
                  <p className="text-5xl font-extrabold text-zinc-900 dark:text-white">{product.ratingsAverage.toFixed(1)}</p>
                  <div className="mt-1 flex justify-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={cn('h-4 w-4', i < Math.round(product.ratingsAverage) ? 'fill-amber-400 text-amber-400' : 'fill-zinc-200 text-zinc-200')} />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{product.ratingsCount} reviews</p>
                </div>
                <div className="flex-1 space-y-1.5">
                  {[5, 4, 3, 2, 1].map((s) => (
                    <div key={s} className="flex items-center gap-2 text-xs">
                      <span className="w-3 text-zinc-500">{s}</span>
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-amber-400"
                          style={{ width: `${s === 5 ? 65 : s === 4 ? 20 : s === 3 ? 10 : 5}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews list */}
              {MOCK_REVIEWS.map((review, i) => (
                <div key={i} className="rounded-2xl border border-zinc-100 p-5 dark:border-zinc-800">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-bold text-white">
                        {review.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-zinc-900 dark:text-white">{review.name}</p>
                        <p className="text-[11px] text-zinc-400">{review.date}</p>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star key={j} className={cn('h-3.5 w-3.5', j < review.rating ? 'fill-amber-400 text-amber-400' : 'fill-zinc-200 text-zinc-200')} />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
