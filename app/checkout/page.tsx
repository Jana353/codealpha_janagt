'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  ShoppingBag, MapPin, User, Mail, Phone,
  Home, Loader2, AlertCircle, CheckCircle,
  ArrowRight, ShieldCheck, Lock
} from 'lucide-react';
import { useCartStore } from '@/lib/store/cart';
import { cn } from '@/lib/utils';

const inputClass = "block w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-4 py-3 text-sm text-zinc-900 placeholder-zinc-400 transition-all focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-400/20 dark:border-zinc-700/80 dark:bg-zinc-800/40 dark:text-white dark:placeholder-zinc-500 dark:focus:border-violet-500 dark:focus:bg-zinc-800";
const labelClass = "mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400";

const STEPS = ['Cart', 'Shipping', 'Review'];

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const {
    items, coupon, clearCart,
    getCartSubtotal, getCartDiscount, getCartTax, getCartTotal, shippingFee,
  } = useCartStore();

  const subtotal = getCartSubtotal();
  const discount = getCartDiscount();
  const tax = getCartTax();
  const total = getCartTotal();
  const freeShipping = subtotal >= 50;

  const [form, setForm] = useState({
    email: '',
    recipientName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'USA',
  });

  useEffect(() => {
    if (session?.user) {
      setForm((f) => ({
        ...f,
        email: session.user?.email || '',
        recipientName: session.user?.name || '',
      }));
    }
  }, [session]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) { setError('Your cart is empty.'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email,
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            name: item.name,
            qty: item.qty,
          })),
          shippingAddress: {
            recipientName: form.recipientName,
            street: form.street,
            city: form.city,
            state: form.state,
            zipCode: form.zipCode,
            country: form.country,
            phone: form.phone,
          },
          couponCode: coupon?.code || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to place order.');
      } else {
        clearCart();
        router.push(`/checkout/success?orderId=${data.orderId}`);
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 text-center px-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-zinc-100 dark:bg-zinc-800/60">
          <ShoppingBag className="h-10 w-10 text-zinc-300 dark:text-zinc-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Nothing to checkout</h2>
          <p className="mt-2 text-zinc-500">Add some products to your cart first.</p>
        </div>
        <Link href="/" className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition hover:shadow-violet-500/40">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Checkout Header */}
      <div className="border-b border-zinc-200/60 bg-white px-4 py-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/" className="text-lg font-extrabold text-zinc-900 dark:text-white">
            Aura<span className="bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">Shop</span>
          </Link>
          {/* Step indicators */}
          <div className="hidden items-center gap-3 sm:flex">
            {STEPS.map((step, i) => (
              <React.Fragment key={step}>
                <div className={cn(
                  'flex items-center gap-1.5 text-xs font-semibold',
                  i === 1 ? 'text-violet-600 dark:text-violet-400' : 'text-zinc-400'
                )}>
                  <div className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold',
                    i === 1
                      ? 'bg-violet-600 text-white'
                      : i < 1
                      ? 'bg-emerald-500 text-white'
                      : 'border border-zinc-300 text-zinc-400 dark:border-zinc-700'
                  )}>
                    {i < 1 ? <CheckCircle className="h-3.5 w-3.5" /> : i + 1}
                  </div>
                  {step}
                </div>
                {i < STEPS.length - 1 && <div className="h-px w-8 bg-zinc-200 dark:bg-zinc-700" />}
              </React.Fragment>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <Lock className="h-3.5 w-3.5 text-emerald-500" /> Secure Checkout
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
            {/* Left — Forms */}
            <div className="space-y-6 lg:col-span-3">
              {/* Contact Information */}
              <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900">
                <div className="flex items-center gap-3 border-b border-zinc-100 px-6 py-4 dark:border-zinc-800">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 dark:bg-violet-950/30">
                    <User className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                  </div>
                  <h2 className="font-bold text-zinc-900 dark:text-white">Contact Information</h2>
                </div>
                <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Full Name</label>
                    <input name="recipientName" type="text" required value={form.recipientName} onChange={handleChange} className={inputClass} placeholder="John Doe" />
                  </div>
                  <div>
                    <label className={labelClass}>Email Address</label>
                    <input name="email" type="email" required value={form.email} onChange={handleChange} className={inputClass} placeholder="john@example.com" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Phone Number</label>
                    <input name="phone" type="tel" required value={form.phone} onChange={handleChange} className={inputClass} placeholder="+1 (555) 000-0000" />
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900">
                <div className="flex items-center gap-3 border-b border-zinc-100 px-6 py-4 dark:border-zinc-800">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 dark:bg-violet-950/30">
                    <MapPin className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                  </div>
                  <h2 className="font-bold text-zinc-900 dark:text-white">Shipping Address</h2>
                </div>
                <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Street Address</label>
                    <input name="street" type="text" required value={form.street} onChange={handleChange} className={inputClass} placeholder="123 Main Street, Apt 4B" />
                  </div>
                  <div>
                    <label className={labelClass}>City</label>
                    <input name="city" type="text" required value={form.city} onChange={handleChange} className={inputClass} placeholder="New York" />
                  </div>
                  <div>
                    <label className={labelClass}>State / Province</label>
                    <input name="state" type="text" required value={form.state} onChange={handleChange} className={inputClass} placeholder="NY" />
                  </div>
                  <div>
                    <label className={labelClass}>ZIP / Postal Code</label>
                    <input name="zipCode" type="text" required value={form.zipCode} onChange={handleChange} className={inputClass} placeholder="10001" />
                  </div>
                  <div>
                    <label className={labelClass}>Country</label>
                    <select name="country" value={form.country} onChange={handleChange} className={inputClass}>
                      <option value="USA">🇺🇸 United States</option>
                      <option value="CAN">🇨🇦 Canada</option>
                      <option value="GBR">🇬🇧 United Kingdom</option>
                      <option value="AUS">🇦🇺 Australia</option>
                      <option value="IND">🇮🇳 India</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Payment notice */}
              <div className="flex items-center gap-3 rounded-2xl border border-emerald-200/60 bg-emerald-50/50 p-4 dark:border-emerald-900/30 dark:bg-emerald-950/10">
                <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-500" />
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  <strong className="text-zinc-800 dark:text-zinc-200">Demo Checkout:</strong> Orders are marked as paid automatically. No real payment is processed.
                </p>
              </div>

              {error && (
                <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400">
                  <AlertCircle className="h-5 w-5 shrink-0" /> {error}
                </div>
              )}
            </div>

            {/* Right — Order Summary */}
            <div className="space-y-4 lg:col-span-2">
              {/* Sticky summary */}
              <div className="sticky top-24">
                <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900">
                  <div className="border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
                    <h2 className="font-bold text-zinc-900 dark:text-white">Order Summary</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">{items.reduce((s, i) => s + i.qty, 0)} items</p>
                  </div>

                  {/* Items */}
                  <div className="max-h-64 divide-y divide-zinc-50 overflow-y-auto dark:divide-zinc-800/50">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 px-5 py-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
                          {(item.image?.startsWith('http') || item.image?.startsWith('/')) ? (
                            <img src={item.image} alt={item.name} className="h-full w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/44x44/f4f4f5/a1a1aa?text=?'; }} />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-lg">🛍️</div>
                          )}
                          <span className="absolute -right-1 -top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-zinc-900 text-[9px] font-bold text-white dark:bg-white dark:text-zinc-900">
                            {item.qty}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-xs font-semibold text-zinc-800 dark:text-zinc-200">{item.name}</p>
                          <p className="text-[10px] text-zinc-400">{item.sku}</p>
                        </div>
                        <span className="text-sm font-bold text-zinc-900 dark:text-white">
                          ${(item.price * item.qty).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Totals */}
                  <div className="space-y-2 border-t border-zinc-100 px-5 py-4 text-sm dark:border-zinc-800">
                    <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                      <span>Subtotal</span>
                      <span className="text-zinc-900 dark:text-white">${subtotal.toFixed(2)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                        <span>Discount</span>
                        <span className="font-semibold">−${discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                      <span>Tax (8%)</span>
                      <span className="text-zinc-900 dark:text-white">${tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                      <span>Shipping</span>
                      {freeShipping ? (
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">FREE</span>
                      ) : (
                        <span className="text-zinc-900 dark:text-white">${shippingFee.toFixed(2)}</span>
                      )}
                    </div>
                    <div className="flex justify-between border-t border-zinc-100 pt-3 text-base font-extrabold text-zinc-900 dark:border-zinc-800 dark:text-white">
                      <span>Total</span>
                      <span>${total.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="px-5 pb-5">
                    <button
                      id="place-order-btn"
                      type="submit"
                      disabled={loading}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-4 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition hover:shadow-violet-500/40 hover:scale-[1.01] disabled:opacity-60 disabled:scale-100"
                    >
                      {loading ? (
                        <><Loader2 className="h-4 w-4 animate-spin" /> Placing Order…</>
                      ) : (
                        <><ShoppingBag className="h-4 w-4" /> Place Order · ${total.toFixed(2)}</>
                      )}
                    </button>
                    <p className="mt-3 text-center text-[11px] text-zinc-400">
                      By placing your order, you agree to our{' '}
                      <a href="#" className="underline hover:text-zinc-700">Terms & Conditions</a>.
                    </p>
                  </div>
                </div>

                {/* Trust badges */}
                <div className="mt-4 flex items-center justify-center gap-3 text-[10px] text-zinc-400">
                  <span className="flex items-center gap-1"><Lock className="h-3 w-3" /> SSL Encrypted</span>
                  <span>·</span>
                  <span className="flex items-center gap-1"><ShieldCheck className="h-3 w-3" /> Secure Payment</span>
                  <span>·</span>
                  <span>30-Day Returns</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
