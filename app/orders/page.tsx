'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
  Package, ChevronRight, Truck, CheckCircle2, Clock,
  XCircle, RotateCcw, MapPin, CreditCard, Tag,
  ShoppingBag, ArrowLeft, Search, Filter, Loader2,
  CalendarDays, Hash, ChevronDown, ChevronUp, Box
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  qty: number;
  priceAtPurchase: number;
}

interface StatusEntry {
  status: string;
  changedAt: string;
  comment?: string;
}

interface Order {
  _id: string;
  email: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  shippingFee: number;
  total: number;
  status: string;
  statusHistory: StatusEntry[];
  paymentInfo: {
    gateway: string;
    paymentIntentId?: string;
    status: string;
  };
  shippingAddress: {
    recipientName: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    phone: string;
  };
  couponCode?: string | null;
  createdAt: string;
  updatedAt: string;
}

const STATUS_CONFIG: Record<string, {
  label: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  dot: string;
}> = {
  pending: {
    label: 'Pending',
    icon: Clock,
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800/50',
    dot: 'bg-amber-500',
  },
  confirmed: {
    label: 'Confirmed',
    icon: CheckCircle2,
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-800/50',
    dot: 'bg-blue-500',
  },
  shipped: {
    label: 'Shipped',
    icon: Truck,
    color: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-50 border-violet-200 dark:bg-violet-950/30 dark:border-violet-800/50',
    dot: 'bg-violet-500',
  },
  delivered: {
    label: 'Delivered',
    icon: CheckCircle2,
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800/50',
    dot: 'bg-emerald-500',
  },
  cancelled: {
    label: 'Cancelled',
    icon: XCircle,
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800/50',
    dot: 'bg-red-500',
  },
  returned: {
    label: 'Returned',
    icon: RotateCcw,
    color: 'text-zinc-600 dark:text-zinc-400',
    bg: 'bg-zinc-50 border-zinc-200 dark:bg-zinc-800/50 dark:border-zinc-700/50',
    dot: 'bg-zinc-500',
  },
};

const STATUSES = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function timeAgo(dateStr: string) {
  const now = new Date();
  const past = new Date(dateStr);
  const diffMs = now.getTime() - past.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateStr);
}

// ─── Order Card ───
function OrderCard({ order, isExpanded, onToggle }: {
  order: Order;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const config = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  const StatusIcon = config.icon;

  // Progress steps
  const progressSteps = ['pending', 'confirmed', 'shipped', 'delivered'];
  const currentStepIndex = progressSteps.indexOf(order.status);
  const isCancelledOrReturned = order.status === 'cancelled' || order.status === 'returned';

  return (
    <div className={cn(
      'group rounded-2xl border transition-all duration-300',
      'bg-white dark:bg-zinc-900',
      isExpanded
        ? 'border-violet-200 shadow-lg shadow-violet-500/5 dark:border-violet-800/50'
        : 'border-zinc-200/80 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800/60 dark:hover:border-zinc-700'
    )}>
      {/* ─── Card Header ─── */}
      <button
        onClick={onToggle}
        className="flex w-full items-start gap-4 p-5 text-left sm:items-center"
      >
        {/* Status indicator */}
        <div className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border',
          config.bg
        )}>
          <StatusIcon className={cn('h-5 w-5', config.color)} />
        </div>

        {/* Order info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-sm font-bold text-zinc-900 dark:text-white">
              #{order._id.slice(-8).toUpperCase()}
            </span>
            <span className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold',
              config.bg, config.color
            )}>
              <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
              {config.label}
            </span>
          </div>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {order.items.length} item{order.items.length > 1 ? 's' : ''} · {formatDate(order.createdAt)}
          </p>

          {/* Items preview */}
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300 truncate">
            {order.items.map((item) => item.productName).join(', ')}
          </p>
        </div>

        {/* Total + expand */}
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="text-lg font-bold text-zinc-900 dark:text-white">
            ${order.total.toFixed(2)}
          </span>
          <span className="text-[11px] text-zinc-400">{timeAgo(order.createdAt)}</span>
          <div className={cn(
            'mt-1 flex h-6 w-6 items-center justify-center rounded-full transition-colors',
            'bg-zinc-100 dark:bg-zinc-800'
          )}>
            {isExpanded
              ? <ChevronUp className="h-3.5 w-3.5 text-zinc-500" />
              : <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
            }
          </div>
        </div>
      </button>

      {/* ─── Expanded Details ─── */}
      {isExpanded && (
        <div className="border-t border-zinc-100 dark:border-zinc-800/60">
          {/* Progress Bar (only for active orders) */}
          {!isCancelledOrReturned && (
            <div className="px-5 pt-5">
              <div className="flex items-center justify-between gap-1">
                {progressSteps.map((step, i) => {
                  const isActive = i <= currentStepIndex;
                  const isCurrent = i === currentStepIndex;
                  const stepConfig = STATUS_CONFIG[step];
                  const StepIcon = stepConfig.icon;

                  return (
                    <React.Fragment key={step}>
                      <div className="flex flex-col items-center gap-1.5">
                        <div className={cn(
                          'flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all',
                          isActive
                            ? 'border-violet-500 bg-violet-500 text-white'
                            : 'border-zinc-200 bg-white text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800',
                          isCurrent && 'ring-4 ring-violet-500/20'
                        )}>
                          <StepIcon className="h-3.5 w-3.5" />
                        </div>
                        <span className={cn(
                          'text-[10px] font-semibold capitalize',
                          isActive ? 'text-violet-600 dark:text-violet-400' : 'text-zinc-400'
                        )}>
                          {step}
                        </span>
                      </div>
                      {i < progressSteps.length - 1 && (
                        <div className={cn(
                          'h-0.5 flex-1 rounded-full -mt-5',
                          i < currentStepIndex
                            ? 'bg-violet-500'
                            : 'bg-zinc-200 dark:bg-zinc-700'
                        )} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}

          {/* Items list */}
          <div className="p-5 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Box className="h-3.5 w-3.5" /> Items
            </h4>
            <div className="space-y-2">
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3 dark:bg-zinc-800/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">
                      {item.productName}
                    </p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      SKU: {item.sku} · Qty: {item.qty}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-zinc-900 dark:text-white shrink-0 ml-4">
                    ${(item.priceAtPurchase * item.qty).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom details grid */}
          <div className="grid grid-cols-1 gap-px border-t border-zinc-100 bg-zinc-100 dark:border-zinc-800/60 dark:bg-zinc-800/30 sm:grid-cols-3 rounded-b-2xl overflow-hidden">
            {/* Shipping */}
            <div className="bg-white p-4 dark:bg-zinc-900">
              <div className="flex items-center gap-1.5 mb-2">
                <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Shipping</span>
              </div>
              <p className="text-sm font-medium text-zinc-900 dark:text-white">
                {order.shippingAddress.recipientName}
              </p>
              <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                {order.shippingAddress.street}<br />
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
              </p>
            </div>

            {/* Payment */}
            <div className="bg-white p-4 dark:bg-zinc-900">
              <div className="flex items-center gap-1.5 mb-2">
                <CreditCard className="h-3.5 w-3.5 text-zinc-400" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Payment</span>
              </div>
              <div className="space-y-1 text-xs text-zinc-500">
                <p>
                  <span className="text-zinc-400">Status: </span>
                  <span className={cn(
                    'font-semibold',
                    order.paymentInfo.status === 'paid' ? 'text-emerald-600 dark:text-emerald-400' :
                    order.paymentInfo.status === 'refunded' ? 'text-amber-600 dark:text-amber-400' :
                    'text-zinc-600 dark:text-zinc-300'
                  )}>
                    {order.paymentInfo.status.charAt(0).toUpperCase() + order.paymentInfo.status.slice(1)}
                  </span>
                </p>
                <p><span className="text-zinc-400">Via: </span><span className="capitalize text-zinc-700 dark:text-zinc-300">{order.paymentInfo.gateway}</span></p>
                {order.couponCode && (
                  <p className="flex items-center gap-1">
                    <Tag className="h-3 w-3 text-violet-500" />
                    <span className="font-semibold text-violet-600 dark:text-violet-400">{order.couponCode}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Summary */}
            <div className="bg-white p-4 dark:bg-zinc-900">
              <div className="flex items-center gap-1.5 mb-2">
                <Hash className="h-3.5 w-3.5 text-zinc-400" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Summary</span>
              </div>
              <div className="space-y-0.5 text-xs">
                <div className="flex justify-between text-zinc-500">
                  <span>Subtotal</span><span>${order.subtotal.toFixed(2)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Discount</span><span>-${order.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-500">
                  <span>Tax</span><span>${order.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-500">
                  <span>Shipping</span><span>${order.shippingFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-zinc-100 pt-1 mt-1 dark:border-zinc-800">
                  <span className="font-bold text-zinc-900 dark:text-white">Total</span>
                  <span className="font-bold text-zinc-900 dark:text-white">${order.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Status History Timeline */}
          {order.statusHistory.length > 0 && (
            <div className="p-5 border-t border-zinc-100 dark:border-zinc-800/60">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3 flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" /> Timeline
              </h4>
              <div className="relative space-y-0">
                {order.statusHistory.map((entry, idx) => {
                  const entryConfig = STATUS_CONFIG[entry.status] || STATUS_CONFIG.pending;
                  const isLast = idx === order.statusHistory.length - 1;

                  return (
                    <div key={idx} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={cn('h-2.5 w-2.5 rounded-full mt-1.5 shrink-0', entryConfig.dot)} />
                        {!isLast && <div className="w-px flex-1 bg-zinc-200 dark:bg-zinc-700 my-1" />}
                      </div>
                      <div className={cn('pb-3', isLast ? 'pb-0' : '')}>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-white capitalize">
                          {entry.status}
                        </p>
                        {entry.comment && (
                          <p className="text-xs text-zinc-500 mt-0.5">{entry.comment}</p>
                        )}
                        <p className="text-[11px] text-zinc-400 mt-0.5">{formatDateTime(entry.changedAt)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main Orders Page ───
export default function OrdersPage() {
  const { data: session, status: sessionStatus } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchEmail, setSearchEmail] = useState('');
  const [emailInput, setEmailInput] = useState('');

  // Determine which email to use
  const email = session?.user?.email || searchEmail;

  useEffect(() => {
    if (sessionStatus === 'loading') return;

    // If logged in, fetch immediately
    if (session?.user?.email) {
      fetchOrders(session.user.email);
    }
    // If not logged in and no email entered, show the email lookup form
  }, [session, sessionStatus]);

  const fetchOrders = async (fetchEmail: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders?email=${encodeURIComponent(fetchEmail)}`);
      const data = await res.json();
      setOrders(data.orders || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setSearchEmail(emailInput.trim());
      fetchOrders(emailInput.trim());
    }
  };

  const filtered = statusFilter === 'all'
    ? orders
    : orders.filter((o) => o.status === statusFilter);

  const statusCounts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Show email lookup if not logged in and no email searched yet
  const showEmailLookup = sessionStatus !== 'loading' && !session && !searchEmail;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-200/60 bg-white dark:border-zinc-800/60 dark:bg-zinc-900">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Shop
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 shadow-lg shadow-violet-500/20">
              <Package className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">My Orders</h1>
              <p className="text-sm text-zinc-500">
                {email ? (
                  <>Showing orders for <span className="font-medium text-zinc-700 dark:text-zinc-300">{email}</span></>
                ) : (
                  'Track and manage your purchases'
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        {/* Email lookup for guests */}
        {showEmailLookup && (
          <div className="mb-8 rounded-2xl border border-zinc-200/80 bg-white p-8 text-center dark:border-zinc-800/60 dark:bg-zinc-900">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 mx-auto mb-4 dark:bg-violet-950/30">
              <Search className="h-7 w-7 text-violet-500" />
            </div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-1">Look up your orders</h2>
            <p className="text-sm text-zinc-500 mb-5">
              Enter the email you used when placing your order, or{' '}
              <Link href="/login" className="font-semibold text-violet-600 hover:text-violet-700 dark:text-violet-400">
                sign in
              </Link>{' '}
              to see them automatically.
            </p>
            <form onSubmit={handleEmailLookup} className="flex max-w-md mx-auto gap-2">
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="customer@aurashop.com"
                required
                className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 transition focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-400/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              />
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-500/20 transition hover:shadow-violet-500/40"
              >
                Find Orders
              </button>
            </form>
            <p className="mt-3 text-xs text-zinc-400">
              Try: <button onClick={() => { setEmailInput('customer@aurashop.com'); }} className="font-medium text-violet-500 hover:text-violet-600">customer@aurashop.com</button>
            </p>
          </div>
        )}

        {/* Status filter tabs */}
        {!showEmailLookup && !loading && orders.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-zinc-400 mr-1" />
            {STATUSES.map((s) => {
              const count = s === 'all' ? orders.length : (statusCounts[s] || 0);
              if (s !== 'all' && count === 0) return null;
              const active = statusFilter === s;
              return (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all',
                    active
                      ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-900'
                      : 'border border-zinc-200 text-zinc-500 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800'
                  )}
                >
                  <span className="capitalize">{s}</span>
                  <span className={cn(
                    'flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold',
                    active
                      ? 'bg-white/20 text-white dark:bg-zinc-900/30 dark:text-zinc-900'
                      : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                  )}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Loading */}
        {loading && !showEmailLookup && (
          <div className="flex min-h-64 items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-200 border-t-violet-500 dark:border-zinc-800 dark:border-t-violet-400" />
              <p className="text-sm text-zinc-400">Loading your orders…</p>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && !showEmailLookup && orders.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-4 text-center rounded-2xl border border-zinc-200/80 bg-white p-12 dark:border-zinc-800/60 dark:bg-zinc-900">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-zinc-800">
              <ShoppingBag className="h-8 w-8 text-zinc-300 dark:text-zinc-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-zinc-800 dark:text-zinc-200">No orders yet</p>
              <p className="mt-1 text-sm text-zinc-500">
                Start shopping and your orders will appear here.
              </p>
            </div>
            <Link
              href="/"
              className="mt-2 rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Browse Products
            </Link>
          </div>
        )}

        {/* Orders list */}
        {!loading && !showEmailLookup && filtered.length > 0 && (
          <div className="space-y-3">
            {filtered.map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                isExpanded={expandedId === order._id}
                onToggle={() => setExpandedId(expandedId === order._id ? null : order._id)}
              />
            ))}
          </div>
        )}

        {/* No results for filter */}
        {!loading && !showEmailLookup && orders.length > 0 && filtered.length === 0 && (
          <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
            <p className="text-sm text-zinc-500">No orders match this filter.</p>
            <button
              onClick={() => setStatusFilter('all')}
              className="text-sm font-semibold text-violet-600 hover:text-violet-700 dark:text-violet-400"
            >
              Show all orders
            </button>
          </div>
        )}

        {/* Quick stats when orders exist */}
        {!loading && !showEmailLookup && orders.length > 0 && (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Total Orders', value: orders.length, icon: Package, color: 'text-violet-500' },
              { label: 'Total Spent', value: `$${orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0).toFixed(0)}`, icon: CreditCard, color: 'text-emerald-500' },
              { label: 'Delivered', value: statusCounts['delivered'] || 0, icon: CheckCircle2, color: 'text-emerald-500' },
              { label: 'Active', value: (statusCounts['pending'] || 0) + (statusCounts['confirmed'] || 0) + (statusCounts['shipped'] || 0), icon: Truck, color: 'text-blue-500' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div
                key={label}
                className="flex items-center gap-3 rounded-xl border border-zinc-200/80 bg-white px-4 py-3 dark:border-zinc-800/60 dark:bg-zinc-900"
              >
                <Icon className={cn('h-5 w-5 shrink-0', color)} />
                <div>
                  <p className="text-lg font-extrabold text-zinc-900 dark:text-white">{value}</p>
                  <p className="text-[11px] text-zinc-400 font-medium">{label}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
