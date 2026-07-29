'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  FolderTree, 
  ShoppingBag, 
  Receipt, 
  Percent, 
  Users, 
  Settings, 
  ArrowLeft,
  Store
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    { label: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
    { label: 'Categories', icon: FolderTree, href: '/admin/categories' },
    { label: 'Products', icon: ShoppingBag, href: '/admin/products' },
    { label: 'Orders', icon: Receipt, href: '/admin/orders' },
    { label: 'Coupons', icon: Percent, href: '/admin/discount' },
    { label: 'Vendors', icon: Users, href: '/admin/vendors' },
    { label: 'Settings', icon: Settings, href: '/admin/settings' },
  ];

  return (
    <aside className="w-64 glass border-r border-border min-h-screen p-4 flex flex-col justify-between hidden md:flex">
      <div>
        <div className="flex items-center gap-3 px-3 py-4 mb-6">
          <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none tracking-tight">AuraShop</h1>
            <span className="text-xs text-muted-foreground font-semibold">Management Console</span>
          </div>
        </div>

        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative overflow-hidden",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <item.icon className={cn("w-5 h-5 transition-transform duration-200 group-hover:scale-105", isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground")} />
                <span>{item.label}</span>
                {!isActive && (
                  <span className="absolute inset-y-0 left-0 w-1 bg-primary scale-y-0 transition-transform origin-left group-hover:scale-y-100" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-border">
        <Link
          href="/"
          className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-all duration-200"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Store</span>
        </Link>
      </div>
    </aside>
  );
}
