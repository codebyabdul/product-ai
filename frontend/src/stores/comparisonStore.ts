import { create } from "zustand";
import { Product } from "@/features/products/types";

interface ComparisonState {
  items: Product[];
  isOpen: boolean;
  addProduct: (product: Product) => void;
  removeProduct: (productId: string) => void;
  toggleProduct: (product: Product) => void;
  clear: () => void;
  setIsOpen: (open: boolean) => void;
  hasProduct: (productId: string) => boolean;
}

export const useComparisonStore = create<ComparisonState>((set, get) => ({
  items: [],
  isOpen: false,

  addProduct: (product: Product) => {
    const { items } = get();
    if (items.some((p) => p.id === product.id)) return;
    if (items.length >= 4) {
      // Maximum 4 products for comparison
      set({ items: [...items.slice(1), product], isOpen: true });
    } else {
      set({ items: [...items, product], isOpen: true });
    }
  },

  removeProduct: (productId: string) => {
    set((state) => ({
      items: state.items.filter((p) => p.id !== productId),
    }));
  },

  toggleProduct: (product: Product) => {
    const { items, addProduct, removeProduct } = get();
    if (items.some((p) => p.id === product.id)) {
      removeProduct(product.id);
    } else {
      addProduct(product);
    }
  },

  clear: () => set({ items: [], isOpen: false }),
  setIsOpen: (isOpen: boolean) => set({ isOpen }),
  hasProduct: (productId: string) => get().items.some((p) => p.id === productId),
}));
