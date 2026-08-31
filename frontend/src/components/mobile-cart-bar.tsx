"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useCartStore, cartCount, cartTotal } from "@/store/cart-store";
import { useCartUiStore } from "@/store/cart-ui-store";

/**
 * A thumb-reachable cart bar fixed to the bottom of the viewport on small
 * screens only (`sm:hidden`) — the header's cart icon sits at the top,
 * which is a stretch for one-handed phone use once a page scrolls. Only
 * appears once there's something in the cart, and slides away rather
 * than just popping in/out.
 */
export function MobileCartBar() {
  const lines = useCartStore((state) => state.lines);
  const toggle = useCartUiStore((state) => state.toggle);
  const count = cartCount(lines);
  const total = cartTotal(lines);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-4 sm:hidden">
      <AnimatePresence>
        {count > 0 && (
          <motion.button
            key="mobile-cart-bar"
            onClick={toggle}
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 340, damping: 30 }}
            whileTap={{ scale: 0.97 }}
            className="pointer-events-auto flex w-full items-center justify-between rounded-full bg-accent px-5 py-3.5 text-accent-foreground shadow-xl"
          >
            <span className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-foreground/20 px-1.5 text-xs">
                {count}
              </span>
              View cart
            </span>
            <span className="text-sm font-semibold">${total.toFixed(2)}</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
