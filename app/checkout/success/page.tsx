'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, ShoppingBag, Home, Package, Loader2 } from 'lucide-react';

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-lg flex-col items-center justify-center gap-8 px-4 py-16 text-center">
      {/* Animated check mark */}
      <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-green-50 dark:bg-green-950/30">
        <div className="absolute inset-0 animate-ping rounded-full bg-green-100 opacity-40 dark:bg-green-900/30" />
        <CheckCircle className="h-14 w-14 text-green-500" />
      </div>

      {/* Text */}
      <div>
        <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white">
          Order Confirmed! 🎉
        </h1>
        <p className="mt-3 text-lg text-zinc-500 dark:text-zinc-400">
          Thank you for shopping with AuraShop. Your order has been placed successfully.
        </p>
        {orderId && (
          <div className="mt-4 inline-block rounded-xl bg-zinc-100 px-4 py-2.5 dark:bg-zinc-800">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Order ID</p>
            <p className="mt-0.5 font-mono text-sm font-bold text-zinc-800 dark:text-zinc-200 break-all">
              {orderId}
            </p>
          </div>
        )}
      </div>

      {/* Info cards */}
      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          {
            icon: Package,
            title: 'Processing',
            desc: "We're preparing your order for shipment.",
          },
          {
            icon: CheckCircle,
            title: 'Confirmation',
            desc: 'An order summary has been noted to your account.',
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="flex items-start gap-3 rounded-xl border border-zinc-100 bg-zinc-50 p-4 text-left dark:border-zinc-800 dark:bg-zinc-800/60"
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500" />
            <div>
              <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{title}</p>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* CTA buttons */}
      <div className="flex flex-col gap-3 w-full sm:flex-row sm:justify-center">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <Home className="h-4 w-4" />
          Continue Shopping
        </Link>
        <Link
          href="/login"
          className="flex items-center justify-center gap-2 rounded-full border border-zinc-200 px-6 py-3 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <ShoppingBag className="h-4 w-4" />
          View My Orders
        </Link>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[80vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
