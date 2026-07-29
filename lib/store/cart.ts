import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string; // combination of productId and variantSku if applicable
  productId: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  image: string;
  qty: number;
  stock: number;
  variantId?: string | null;
  selectedAttributes?: Record<string, string>;
  vendorId?: string | null;
}

export interface CouponInfo {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount?: number;
}

interface CartState {
  items: CartItem[];
  coupon: CouponInfo | null;
  shippingFee: number;
  taxRate: number;
  
  // Actions
  addItem: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  applyCoupon: (coupon: CouponInfo) => void;
  removeCoupon: () => void;
  clearCart: () => void;
  
  // Derived state calculators (helper functions)
  getCartSubtotal: () => number;
  getCartDiscount: () => number;
  getCartTax: () => number;
  getCartTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,
      shippingFee: 15, // flat shipping fee for demo
      taxRate: 0.08,   // 8% tax rate

      addItem: (newItem, qty = 1) => {
        set((state) => {
          const existingIndex = state.items.findIndex((item) => item.id === newItem.id);
          let newItems = [...state.items];

          if (existingIndex > -1) {
            const currentQty = newItems[existingIndex].qty;
            const updatedQty = Math.min(currentQty + qty, newItem.stock);
            newItems[existingIndex] = {
              ...newItems[existingIndex],
              qty: updatedQty,
            };
          } else {
            newItems.push({ ...newItem, qty: Math.min(qty, newItem.stock) });
          }

          return { items: newItems };
        });
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },

      updateQty: (id, qty) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, qty: Math.min(Math.max(1, qty), item.stock) } : item
          ),
        }));
      },

      applyCoupon: (coupon) => {
        set({ coupon });
      },

      removeCoupon: () => {
        set({ coupon: null });
      },

      clearCart: () => {
        set({ items: [], coupon: null });
      },

      getCartSubtotal: () => {
        return get().items.reduce((sum, item) => sum + item.price * item.qty, 0);
      },

      getCartDiscount: () => {
        const subtotal = get().getCartSubtotal();
        const coupon = get().coupon;
        if (!coupon) return 0;

        if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
          return 0;
        }

        if (coupon.discountType === 'percentage') {
          return parseFloat(((subtotal * coupon.discountValue) / 100).toFixed(2));
        } else {
          return Math.min(coupon.discountValue, subtotal);
        }
      },

      getCartTax: () => {
        const subtotal = get().getCartSubtotal();
        const discount = get().getCartDiscount();
        return parseFloat(((subtotal - discount) * get().taxRate).toFixed(2));
      },

      getCartTotal: () => {
        const subtotal = get().getCartSubtotal();
        const discount = get().getCartDiscount();
        const tax = get().getCartTax();
        const shipping = subtotal > 0 ? get().shippingFee : 0;
        return parseFloat((subtotal - discount + tax + shipping).toFixed(2));
      },
    }),
    {
      name: 'aurashop-cart',
    }
  )
);
