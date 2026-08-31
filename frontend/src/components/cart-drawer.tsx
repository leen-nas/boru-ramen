"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useCartStore, cartTotal } from "@/store/cart-store";
import { useCartUiStore } from "@/store/cart-ui-store";
import { BowlMark } from "./icons";

export function CartDrawer() {
  const isOpen = useCartUiStore((state) => state.isOpen);
  const close = useCartUiStore((state) => state.close);
  const lines = useCartStore((state) => state.lines);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const total = cartTotal(lines);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.aside
            className="fixed top-0 right-0 z-50 flex h-full w-full max-w-sm flex-col bg-surface shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="text-lg font-semibold">Your cart</h2>
              <button
                onClick={close}
                aria-label="Close cart"
                className="text-2xl leading-none text-muted hover:text-foreground"
              >
                &times;
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center text-muted">
                <BowlMark className="h-8 w-8" />
                <p>Your cart is empty.</p>
              </div>
            ) : (
              <ul className="flex-1 overflow-y-auto px-5 py-4">
                {lines.map((line) => (
                  <li
                    key={line.menuItem.id}
                    className="flex items-start gap-3 border-b border-border py-4 first:pt-0 last:border-none"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-ink to-accent/40 text-ink-foreground/70">
                      <BowlMark className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium">{line.menuItem.name}</p>
                        <p className="text-sm font-medium whitespace-nowrap">
                          ${(line.menuItem.price * line.quantity).toFixed(2)}
                        </p>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <QuantityStepper
                          quantity={line.quantity}
                          onChange={(next) => setQuantity(line.menuItem.id, next)}
                        />
                        <button
                          onClick={() => removeItem(line.menuItem.id)}
                          className="ml-2 text-xs text-muted hover:text-accent"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="border-t border-border px-5 py-4">
              <div className="mb-4 flex items-center justify-between text-base font-semibold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <Link
                href="/checkout"
                onClick={close}
                aria-disabled={lines.length === 0}
                className={`block w-full rounded-full py-3 text-center text-sm font-semibold transition-colors ${
                  lines.length === 0
                    ? "pointer-events-none bg-border text-muted"
                    : "bg-accent text-accent-foreground hover:bg-accent-hover"
                }`}
              >
                Checkout
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function QuantityStepper({
  quantity,
  onChange,
}: {
  quantity: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex items-center rounded-full border border-border">
      <button
        onClick={() => onChange(quantity - 1)}
        aria-label="Decrease quantity"
        className="flex h-6 w-6 items-center justify-center text-sm hover:text-accent"
      >
        &minus;
      </button>
      <span className="w-5 text-center text-xs font-medium">{quantity}</span>
      <button
        onClick={() => onChange(quantity + 1)}
        aria-label="Increase quantity"
        className="flex h-6 w-6 items-center justify-center text-sm hover:text-accent"
      >
        +
      </button>
    </div>
  );
}
