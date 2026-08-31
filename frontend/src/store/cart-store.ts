import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MenuItem } from "@/lib/types";

export interface CartLine {
  menuItem: MenuItem;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
  // Bumped every time an item is added, purely so the header's cart badge
  // can watch it and re-trigger its pulse animation (see Header).
  lastAddedAt: number;
  addItem: (item: MenuItem) => void;
  removeItem: (menuItemId: number) => void;
  setQuantity: (menuItemId: number, quantity: number) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      lastAddedAt: 0,

      addItem: (item) => {
        const { lines } = get();
        const existing = lines.find((line) => line.menuItem.id === item.id);
        set({
          lines: existing
            ? lines.map((line) =>
                line.menuItem.id === item.id
                  ? { ...line, quantity: line.quantity + 1 }
                  : line,
              )
            : [...lines, { menuItem: item, quantity: 1 }],
          lastAddedAt: Date.now(),
        });
      },

      removeItem: (menuItemId) =>
        set({
          lines: get().lines.filter((line) => line.menuItem.id !== menuItemId),
        }),

      setQuantity: (menuItemId, quantity) =>
        set({
          // Dropping to 0 (or below) removes the line entirely rather than
          // leaving a "0x Dumplings" row in the cart.
          lines:
            quantity <= 0
              ? get().lines.filter((line) => line.menuItem.id !== menuItemId)
              : get().lines.map((line) =>
                  line.menuItem.id === menuItemId ? { ...line, quantity } : line,
                ),
        }),

      clear: () => set({ lines: [] }),
    }),
    { name: "boru-ramen-cart" },
  ),
);

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartTotal(lines: CartLine[]): number {
  return lines.reduce(
    (sum, line) => sum + line.menuItem.price * line.quantity,
    0,
  );
}
