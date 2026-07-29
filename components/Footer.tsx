'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Send, ShieldCheck, Truck, RotateCcw } from 'lucide-react';

// Inline social SVG icons (lucide-react v1 doesn't export brand icons)
const XIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L2.252 2.25h6.836l4.265 5.638Zm-1.161 17.52h1.833L7.084 4.126H5.117Z" />
  </svg>
);
const InstagramIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="2" y="2" width="20" height="20" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);
const YoutubeIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z" />
  </svg>
);
const GithubIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <footer className="border-t border-zinc-200 bg-white text-zinc-600 transition-colors duration-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
      {/* Top Highlights Banner */}
      <div className="border-b border-zinc-100 bg-zinc-50/50 py-8 dark:border-zinc-800/50 dark:bg-zinc-950/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-950/30 dark:text-violet-400">
                <Truck className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Free Fast Shipping</h4>
                <p className="text-xs text-zinc-500">Free delivery on all orders over $50</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-950/30 dark:text-violet-400">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Secure Checkout</h4>
                <p className="text-xs text-zinc-500">SSL encrypted transactions & safety</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-950/30 dark:text-violet-400">
                <RotateCcw className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white">30-Day Returns</h4>
                <p className="text-xs text-zinc-500">Hassle-free, easy return policy</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Newsletter */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-5">
          {/* Logo & Intro */}
          <div className="lg:col-span-2 space-y-6">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-950 font-bold text-white dark:bg-white dark:text-zinc-950">
                A
              </div>
              <span className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                Aura<span className="bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">Shop</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-zinc-500 max-w-sm">
              We bring you the absolute premium tier of curated tech, gadgets, and apparel. Experience seamless shopping built with modern standards.
            </p>
            <div className="flex items-center gap-3">
              {[
                { icon: XIcon, href: 'https://twitter.com' },
                { icon: InstagramIcon, href: 'https://instagram.com' },
                { icon: YoutubeIcon, href: 'https://youtube.com' },
                { icon: GithubIcon, href: 'https://github.com' },
              ].map(({ icon: Icon, href }, i) => (
                <a
                  key={i}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition hover:border-violet-500 hover:bg-violet-50 hover:text-violet-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-violet-400 dark:hover:bg-violet-950/20 dark:hover:text-violet-400"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Column 1: Shop */}
          <div>
            <h5 className="mb-4 text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">Shop</h5>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/?category=smartphones" className="hover:text-zinc-900 dark:hover:text-white transition">Smartphones</Link>
              </li>
              <li>
                <Link href="/?category=laptops" className="hover:text-zinc-900 dark:hover:text-white transition">Laptops</Link>
              </li>
              <li>
                <Link href="/?category=audio" className="hover:text-zinc-900 dark:hover:text-white transition">Audio</Link>
              </li>
              <li>
                <Link href="/?category=wearables" className="hover:text-zinc-900 dark:hover:text-white transition">Wearables</Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Support */}
          <div>
            <h5 className="mb-4 text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">Support</h5>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-zinc-900 dark:hover:text-white transition">Help Center</Link>
              </li>
              <li>
                <Link href="/" className="hover:text-zinc-900 dark:hover:text-white transition">Track Order</Link>
              </li>
              <li>
                <Link href="/" className="hover:text-zinc-900 dark:hover:text-white transition">Shipping Policy</Link>
              </li>
              <li>
                <Link href="/" className="hover:text-zinc-900 dark:hover:text-white transition">Contact Us</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Newsletter */}
          <div className="space-y-4">
            <h5 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">Newsletter</h5>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Subscribe to receive updates, access to exclusive deals, and more.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3 py-2 text-xs focus:border-zinc-950 focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-950 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-white dark:focus:border-white dark:focus:ring-white"
              />
              <button
                type="submit"
                className="flex items-center justify-center rounded-xl bg-zinc-950 p-2.5 text-white transition hover:bg-zinc-850 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-150"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
            {subscribed && (
              <p className="text-[10px] text-green-600 dark:text-green-400 font-medium">
                ✓ Check your inbox for 10% off coupon!
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Legal / Payment Details */}
      <div className="border-t border-zinc-200 py-8 dark:border-zinc-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row text-xs text-zinc-500">
            <p>© {new Date().getFullYear()} AuraShop. Built for excellence.</p>
            {/* Payment methods mock */}
            <div className="flex items-center gap-2">
              {['Visa', 'MC', 'Amex', 'PayPal', 'ApplePay'].map((brand) => (
                <span
                  key={brand}
                  className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-bold tracking-tight text-[10px] uppercase text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  {brand}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
