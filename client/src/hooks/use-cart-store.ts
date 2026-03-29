import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from '@shared/schema';
import { getDiscountedPriceEUR, getOriginalPriceEUR } from '@shared/pricing';

interface CartItem extends Product {
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  addItem: (product: Product) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  toggleCart: () => void;
  clearCart: () => void;
  originalTotal: () => number;
  total: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: (product) => set((state) => {
        const existing = state.items.find((item) => item.id === product.id);
        if (existing) {
          return {
            items: state.items.map((item) =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            ),
            isOpen: true,
          };
        }
        return { items: [...state.items, { ...product, quantity: 1 }], isOpen: true };
      }),
      removeItem: (productId) => set((state) => ({
        items: state.items.filter((item) => item.id !== productId)
      })),
      updateQuantity: (productId, quantity) => set((state) => ({
        items: state.items.map((item) =>
          item.id === productId ? { ...item, quantity } : item
        )
      })),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      clearCart: () => set({ items: [] }),
      originalTotal: () => {
        const items = get().items;
        return items.reduce((acc, item) => acc + (getOriginalPriceEUR(item.price) * item.quantity), 0);
      },
      total: () => {
        const items = get().items;
        return items.reduce((acc, item) => acc + (getDiscountedPriceEUR(item.price) * item.quantity), 0);
      }
    }),
    {
      name: 'shopping-cart',
    }
  )
);
