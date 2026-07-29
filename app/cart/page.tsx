'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingCart, Trash2, Plus, Minus, Tag, ArrowRight,
  ShoppingBag, Loader2, AlertCircle, CheckCircle, Package, Gift
} from 'lucide-react';
import { useCartStore } from '@/lib/store/cart';
import { cn } from '@/lib/utils';

export default function CartPage() {
  const router = useRouter();
  const {
    items, updateQty, removeItem,
    coupon, applyCoupon, removeCoupon,
    getCartSubtotal, getCartDiscount, getCartTax, getCartTotal,
    shippingFee,
  } = useCartStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  const subtotal = getCartSubtotal();
  const discount = getCartDiscount();
  const tax = getCartTax();
  const total = getCartTotal();
  const freeShipping = subtotal >= 50;

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setCouponError('');
    setCouponSuccess('');
    try {
      const res = await fetch(`/api/coupons/validate?code=${encodeURIComponent(couponInput.trim())}&subtotal=${subtotal}`);
      const data = await res.json();
      if (!res.ok) {
        setCouponError(data.message || 'Invalid coupon.');
      } else {
        applyCoupon({
          code: data.coupon.code,
          discountType: data.coupon.discountType,
          discountValue: data.coupon.discountValue,
          minOrderAmount: data.coupon.minOrderAmount,
        });
        setCouponSuccess(`"${data.coupon.code}" applied! You save ${data.coupon.discountType === 'percentage' ? data.coupon.discountValue + '%' : '$' + data.coupon.discountValue}.`);
        setCouponInput('');
      }
    } catch {
      setCouponError('Could not validate coupon. Please try again.');
    } finally {
      setCouponLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-6 px-4 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-zinc-100 dark:bg-zinc-800/60">
          <ShoppingBag className="h-12 w-12 text-zinc-300 dark:text-zinc-600" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">Your cart is empty</h1>
          <p className="mt-2 text-zinc-500">Looks like you haven&apos;t added anything yet.</p>
        </div>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition hover:shadow-violet-500/40"
        >
          <ShoppingCart className="h-4 w-4" /> Start Shopping
        </Link>
        <div className="text-xs text-zinc-400">
          Try coupon codes: <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">WELCOME10</code> or <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">FLAT20</code>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
          Shopping Cart
          <span className="ml-2 text-base font-semibold text-zinc-400">({items.reduce((s, i) => s + i.qty, 0)} items)</span>
        </h1>
        {!freeShipping && (
          <div className="mt-3 flex items-center gap-2 text-sm text-zinc-500">
            <Truck className="h-4 w-4" />
            <span>Add <strong className="text-zinc-900 dark:text-white">${(50 - subtotal).toFixed(2)}</strong> more to unlock free shipping!</span>
          </div>
        )}
        {freeShipping && (
          <div className="mt-3 flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
            <CheckCircle className="h-4 w-4" /> You qualify for free shipping!
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="space-y-3 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="group flex gap-4 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm transition-all hover:border-zinc-300 dark:border-zinc-800/80 dark:bg-zinc-900 dark:hover:border-zinc-700"
            >
              {/* Image */}
              <Link href={`/products/${item.slug}`} className="shrink-0">
                <div className="h-20 w-20 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
                  {(item.image?.startsWith('http') || item.image?.startsWith('/')) ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/80x80/f4f4f5/a1a1aa?text=?'; }}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-2xl">🛍️</div>
                  )}
                </div>
              </Link>

              {/* Info */}
              <div className="flex flex-1 flex-col justify-between min-w-0">
                <div>
                  <Link href={`/products/${item.slug}`} className="line-clamp-1 text-sm font-semibold text-zinc-900 hover:text-violet-600 transition dark:text-white dark:hover:text-violet-400">
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-[11px] font-medium text-zinc-400">SKU: {item.sku}</p>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  {/* Qty controls */}
                  <div className="flex items-center overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
                    <button
                      onClick={() => { if (item.qty <= 1) removeItem(item.id); else updateQty(item.id, item.qty - 1); }}
                      className="flex h-8 w-8 items-center justify-center text-zinc-500 hover:bg-zinc-50 transition dark:hover:bg-zinc-800"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="flex h-8 w-8 items-center justify-center text-xs font-bold text-zinc-900 dark:text-white">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => updateQty(item.id, item.qty + 1)}
                      disabled={item.qty >= item.stock}
                      className="flex h-8 w-8 items-center justify-center text-zinc-500 hover:bg-zinc-50 transition disabled:opacity-30 dark:hover:bg-zinc-800"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-base font-extrabold text-zinc-900 dark:text-white">
                      ${(item.price * item.qty).toFixed(2)}
                    </span>
                    <span className="text-xs text-zinc-400">${item.price.toFixed(2)} each</span>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-red-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Coupon Hint */}
          <div className="flex items-center gap-2 rounded-xl border border-dashed border-violet-300 bg-violet-50/50 px-4 py-3 text-xs text-violet-600 dark:border-violet-800/50 dark:bg-violet-950/10 dark:text-violet-400">
            <Gift className="h-4 w-4 shrink-0" />
            Use codes <strong>WELCOME10</strong>, <strong>FLAT20</strong>, or <strong>ELECTRO15</strong> for exclusive discounts!
          </div>
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-4">
          {/* Coupon Input */}
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
              <Tag className="h-4 w-4 text-violet-500" /> Discount Code
            </h2>
            {coupon ? (
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2.5 dark:bg-emerald-950/20">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{coupon.code}</span>
                </div>
                <button onClick={removeCoupon} className="text-xs text-red-500 hover:underline">Remove</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter code..."
                  className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50/50 px-3 py-2 text-sm uppercase placeholder:normal-case focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-400/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                  onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                />
                <button
                  onClick={handleApplyCoupon}
                  disabled={couponLoading || !couponInput.trim()}
                  className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  {couponLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                </button>
              </div>
            )}
            {couponError && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-red-500">
                <AlertCircle className="h-3.5 w-3.5" /> {couponError}
              </p>
            )}
            {couponSuccess && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                <CheckCircle className="h-3.5 w-3.5" /> {couponSuccess}
              </p>
            )}
          </div>

          {/* Order Summary */}
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900">
            <h2 className="mb-4 text-sm font-bold text-zinc-900 dark:text-white">Order Summary</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Subtotal ({items.reduce((s, i) => s + i.qty, 0)} items)</span>
                <span className="font-medium text-zinc-900 dark:text-white">${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Discount ({coupon?.code})</span>
                  <span className="font-semibold">−${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Tax (8%)</span>
                <span className="font-medium text-zinc-900 dark:text-white">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Shipping</span>
                {freeShipping ? (
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">FREE</span>
                ) : (
                  <span className="font-medium text-zinc-900 dark:text-white">${shippingFee.toFixed(2)}</span>
                )}
              </div>
              <div className="mt-1 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                <div className="flex justify-between text-lg font-extrabold text-zinc-900 dark:text-white">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <button
              id="proceed-to-checkout"
              onClick={() => router.push('/checkout')}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition hover:shadow-violet-500/40 hover:scale-[1.01]"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </button>
            <Link href="/" className="mt-3 block text-center text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Truck({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
    </svg>
  );
}
