'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  Store, ShoppingCart, Search, User, LogOut, LogIn,
  UserPlus, ChevronDown, X, Menu, Sun, Moon, Package,
  Settings, Heart, Bell
} from 'lucide-react';
import { useCartStore } from '@/lib/store/cart';
import { useTheme } from './ThemeContext';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const items = useCartStore((s) => s.items);
  const cartCount = items.reduce((sum, item) => sum + item.qty, 0);

  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileMenuOpen(false); }, [pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { label: 'Electronics', href: '/?category=electronics' },
    { label: 'Fashion', href: '/?category=fashion' },
    { label: 'Home & Kitchen', href: '/?category=home-kitchen' },
    { label: 'All Products', href: '/' },
  ];

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 w-full transition-all duration-300',
          scrolled
            ? 'border-b border-zinc-200/60 bg-white/90 shadow-sm backdrop-blur-xl dark:border-zinc-800/60 dark:bg-zinc-950/90'
            : 'border-b border-transparent bg-white dark:bg-zinc-950'
        )}
      >
        {/* Top accent bar */}
        <div className="h-0.5 w-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-violet-600" />

        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 shadow-md shadow-violet-500/20">
              <Store className="h-4 w-4 text-white" />
            </div>
            <span className="text-[17px] font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Aura<span className="bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">Shop</span>
            </span>
          </Link>

          {/* Category Nav Links (desktop) */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-zinc-600 transition-all hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden flex-1 max-w-sm md:flex">
            <div className={cn(
              'relative w-full transition-all duration-200',
              searchFocused ? 'scale-[1.02]' : ''
            )}>
              <Search className="pointer-events-none absolute inset-y-0 left-3 my-auto h-3.5 w-3.5 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder="Search products, brands..."
                className="w-full rounded-full border border-zinc-200/80 bg-zinc-50 py-2 pl-9 pr-4 text-sm text-zinc-900 placeholder-zinc-400 transition-all focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-400/20 dark:border-zinc-700/60 dark:bg-zinc-800/50 dark:text-white dark:placeholder-zinc-500 dark:focus:border-violet-500 dark:focus:ring-violet-500/20"
              />
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-1">


            {/* Cart */}
            <Link
              href="/cart"
              aria-label="Shopping Cart"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition-all hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              <ShoppingCart className="h-4.5 w-4.5" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 px-1 text-[10px] font-bold text-white shadow-md shadow-violet-500/30">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            {/* User Menu */}
            <div className="relative hidden md:block" ref={userMenuRef}>
              <button
                id="user-menu-btn"
                onClick={() => setUserMenuOpen((o) => !o)}
                className={cn(
                  'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-all duration-200',
                  userMenuOpen
                    ? 'border-violet-400 bg-violet-50 text-violet-700 dark:border-violet-500 dark:bg-violet-950/30 dark:text-violet-300'
                    : 'border-zinc-200 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:bg-zinc-800'
                )}
              >
                {session ? (
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 text-[10px] font-bold text-white">
                    {session.user?.name?.charAt(0).toUpperCase()}
                  </div>
                ) : (
                  <User className="h-3.5 w-3.5" />
                )}
                <span className="max-w-[80px] truncate">
                  {session?.user?.name?.split(' ')[0] ?? 'Account'}
                </span>
                <ChevronDown className={cn('h-3 w-3 transition-transform duration-200', userMenuOpen && 'rotate-180')} />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 z-50 mt-2 w-56 origin-top-right animate-in fade-in slide-in-from-top-2 rounded-2xl border border-zinc-200/80 bg-white p-1 shadow-xl shadow-zinc-900/10 duration-150 dark:border-zinc-800/80 dark:bg-zinc-900 dark:shadow-zinc-900/50">
                  {session ? (
                    <>
                      <div className="rounded-xl bg-zinc-50 p-3 mb-1 dark:bg-zinc-800/60">
                        <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">Signed in as</p>
                        <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">{session.user?.name}</p>
                        <p className="truncate text-xs text-zinc-500">{session.user?.email}</p>
                      </div>
                      <Link
                        href="/orders"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        <Package className="h-4 w-4 text-zinc-400" /> My Orders
                      </Link>
                      {(session.user as any)?.role === 'admin' && (
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          <Settings className="h-4 w-4 text-zinc-400" /> Admin Panel
                        </Link>
                      )}
                      <div className="my-1 border-t border-zinc-100 dark:border-zinc-800" />
                      <button
                        onClick={() => { setUserMenuOpen(false); signOut({ callbackUrl: '/' }); }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20"
                      >
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        <LogIn className="h-4 w-4 text-zinc-400" /> Sign In
                      </Link>
                      <Link
                        href="/register"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        <UserPlus className="h-4 w-4 text-zinc-400" /> Create Account
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition-all hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Expanded Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-zinc-200 bg-white/95 backdrop-blur-xl px-4 py-4 dark:border-zinc-800 dark:bg-zinc-950/95 md:hidden">
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <Search className="pointer-events-none absolute inset-y-0 left-3 my-auto h-3.5 w-3.5 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-full border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-4 text-sm focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-400/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                />
              </div>
            </form>

            <nav className="space-y-0.5">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="block rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  {link.label}
                </Link>
              ))}
              <div className="my-2 border-t border-zinc-100 dark:border-zinc-800" />
              {session ? (
                <>
                  <div className="rounded-xl bg-zinc-50 px-3 py-2 text-sm dark:bg-zinc-800/60">
                    <p className="font-semibold text-zinc-900 dark:text-white">{session.user?.name}</p>
                    <p className="text-xs text-zinc-500">{session.user?.email}</p>
                  </div>
                  {(session.user as any)?.role === 'admin' && (
                    <Link href="/admin" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800">
                      <Settings className="h-4 w-4" /> Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800">
                    <LogIn className="h-4 w-4" /> Sign In
                  </Link>
                  <Link href="/register" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800">
                    <UserPlus className="h-4 w-4" /> Create Account
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
