'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import {
  Search, Loader2, ChevronLeft, ChevronRight,
  Tag, Truck, ShieldCheck, RotateCcw, Headphones,
  Zap, ArrowRight, Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Variant {
  _id: string;
  sku: string;
  price: number;
  stock: number;
  images?: string[];
}

interface Product {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  images: string[];
  variants: Variant[];
  ratingsAverage: number;
  ratingsCount: number;
  categoryId: { _id: string; name: string; slug: string };
}

interface Category {
  _id: string;
  name: string;
  slug: string;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Electronics: <Zap className="h-4 w-4" />,
  Fashion: <Sparkles className="h-4 w-4" />,
  'Home & Kitchen': <Tag className="h-4 w-4" />,
  Audio: <Headphones className="h-4 w-4" />,
};

const PERKS = [
  {
    icon: Truck,
    title: 'Free Shipping',
    desc: 'On all orders above $50',
    color: 'text-violet-500 bg-violet-50 dark:bg-violet-950/30',
  },
  {
    icon: ShieldCheck,
    title: '2-Year Warranty',
    desc: 'Every item fully covered',
    color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30',
  },
  {
    icon: RotateCcw,
    title: '30-Day Returns',
    desc: 'No questions asked',
    color: 'text-sky-500 bg-sky-50 dark:bg-sky-950/30',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    desc: 'Real humans, any time',
    color: 'text-fuchsia-500 bg-fuchsia-50 dark:bg-fuchsia-950/30',
  },
];

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const queryQ = searchParams.get('q') || '';
  const queryCategory = searchParams.get('category') || '';
  const queryPage = parseInt(searchParams.get('page') || '1', 10);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const LIMIT = 12;

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (queryQ) params.set('q', queryQ);
      if (queryCategory) params.set('category', queryCategory);
      params.set('page', String(queryPage));
      params.set('limit', String(LIMIT));

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();
      setProducts(data.products || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [queryQ, queryCategory, queryPage]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []));
  }, []);

  const pushFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    // Only reset page when changing a non-page filter (e.g. search/category)
    if (key !== 'page') params.delete('page');
    router.push(`/?${params.toString()}`);
  };

  const totalPages = Math.ceil(total / LIMIT);
  const showHero = !queryQ && !queryCategory && queryPage === 1;

  return (
    <div>
      {/* ─── Hero Banner ─── */}
      {showHero && (
        <section className="relative overflow-hidden bg-zinc-950 px-6 py-20 sm:py-28 dark:bg-zinc-950">
          {/* Ambient glows */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-violet-600/20 blur-[100px]" />
            <div className="absolute -right-40 top-20 h-[400px] w-[400px] rounded-full bg-fuchsia-600/15 blur-[120px]" />
            <div className="absolute bottom-0 left-1/2 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-violet-500/10 blur-[80px]" />
          </div>

          {/* Grid overlay */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)`,
              backgroundSize: '40px 40px',
            }}
          />

          <div className="relative mx-auto max-w-7xl">
            <div className="max-w-3xl">
              {/* Badge */}
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-sm font-medium text-violet-300">
                <Sparkles className="h-3.5 w-3.5" />
                New Arrivals — Summer 2026 Collection
              </div>

              <h1 className="mb-5 text-5xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl lg:text-7xl">
                Premium Picks.{' '}
                <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
                  Unreal Prices.
                </span>
              </h1>

              <p className="mb-8 max-w-xl text-lg leading-relaxed text-zinc-400">
                Handpicked electronics, fashion, and home essentials — crafted for those who refuse to compromise on quality.
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => pushFilter('category', 'smartphones')}
                  className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-all hover:shadow-violet-500/40 hover:scale-[1.02]"
                >
                  Shop Smartphones
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
                <button
                  onClick={() => pushFilter('category', '')}
                  className="rounded-full border border-zinc-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 hover:border-zinc-600"
                >
                  Browse All Products
                </button>
              </div>

              {/* Stats */}
              <div className="mt-12 flex flex-wrap gap-8">
                {[
                  { val: '28+', label: 'Products' },
                  { val: '99%', label: 'Satisfaction' },
                  { val: '24/7', label: 'Support' },
                  { val: '4.8★', label: 'Avg Rating' },
                ].map(({ val, label }) => (
                  <div key={label}>
                    <p className="text-2xl font-extrabold text-white">{val}</p>
                    <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── Perks Bar ─── */}
      {showHero && (
        <section className="border-b border-zinc-100 dark:border-zinc-800/60 bg-white dark:bg-zinc-900">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-px lg:grid-cols-4">
              {PERKS.map(({ icon: Icon, title, desc, color }) => (
                <div key={title} className="flex items-center gap-3 px-4 py-5">
                  <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl', color)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-900 dark:text-white">{title}</p>
                    <p className="text-xs text-zinc-500">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── Catalog ─── */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Filters + search status */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => pushFilter('category', '')}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
                !queryCategory
                  ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-900'
                  : 'border border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800'
              )}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => pushFilter('category', cat.slug)}
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
                  queryCategory === cat.slug
                    ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-900'
                    : 'border border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800'
                )}
              >
                {CATEGORY_ICONS[cat.name] && (
                  <span className="opacity-70">{CATEGORY_ICONS[cat.name]}</span>
                )}
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-sm text-zinc-500 shrink-0">
            {queryQ && (
              <span className="flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700 dark:bg-violet-950/30 dark:text-violet-400">
                <Search className="h-3 w-3" />
                &ldquo;{queryQ}&rdquo;
                <button
                  onClick={() => pushFilter('q', '')}
                  className="ml-0.5 hover:text-violet-900 dark:hover:text-violet-200"
                >
                  ×
                </button>
              </span>
            )}
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              {total} product{total !== 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-200 border-t-violet-500 dark:border-zinc-800 dark:border-t-violet-400" />
              <p className="text-sm text-zinc-400">Loading products…</p>
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-4 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-zinc-800">
              <Tag className="h-8 w-8 text-zinc-300 dark:text-zinc-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-zinc-800 dark:text-zinc-200">No products found</p>
              <p className="mt-1 text-sm text-zinc-500">Try a different search or category.</p>
            </div>
            <button
              onClick={() => router.push('/')}
              className="mt-2 rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                {...product}
                categoryName={product.categoryId?.name}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-1.5">
            <button
              disabled={queryPage <= 1}
              onClick={() => pushFilter('page', String(queryPage - 1))}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-zinc-600 transition hover:bg-zinc-50 disabled:opacity-30 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => pushFilter('page', String(i + 1))}
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-xl text-sm font-medium transition',
                  queryPage === i + 1
                    ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-900'
                    : 'border border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800'
                )}
              >
                {i + 1}
              </button>
            ))}
            <button
              disabled={queryPage >= totalPages}
              onClick={() => pushFilter('page', String(queryPage + 1))}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-zinc-600 transition hover:bg-zinc-50 disabled:opacity-30 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-96 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-200 border-t-violet-500 dark:border-zinc-800 dark:border-t-violet-400" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
