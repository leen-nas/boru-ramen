"use client";

import { useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/auth-store";
import { useCartStore, cartCount } from "@/store/cart-store";
import { useCartUiStore } from "@/store/cart-ui-store";
import { cartIconRef } from "@/lib/cart-icon-ref";

export function Header() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const lines = useCartStore((state) => state.lines);
  const lastAddedAt = useCartStore((state) => state.lastAddedAt);
  const toggleCart = useCartUiStore((state) => state.toggle);
  const count = cartCount(lines);
  const isStaffOrAdmin = user?.role === "staff" || user?.role === "admin";

  // A plain inline `ref={(el) => ...}` is a fresh function on every
  // render, which makes React call it with `null` then the element again
  // on every re-render (e.g. every time the cart count changes) instead
  // of only on mount/unmount. Not the cause of the flight-direction bug
  // (the element is reattached synchronously either way), but there's no
  // reason to churn it — useCallback keeps it stable.
  const setCartIconRef = useCallback((el: HTMLButtonElement | null) => {
    cartIconRef.current = el;
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-xl font-bold tracking-tight text-foreground">
            Boru Ramen
          </span>
          <span className="hidden text-xs tracking-wide text-muted sm:inline">
            ramen shop
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/#menu"
            className="text-sm font-medium text-foreground/70 transition-colors hover:text-accent"
          >
            Menu
          </Link>
          <Link
            href="/reservations"
            className="text-sm font-medium text-foreground/70 transition-colors hover:text-accent"
          >
            Reservations
          </Link>
        </nav>

        <div className="flex items-center gap-5">
          {user ? (
            <div className="hidden items-center gap-4 sm:flex">
              {isStaffOrAdmin && (
                <Link
                  href="/admin"
                  className="text-sm font-medium text-accent hover:text-accent-hover"
                >
                  Admin
                </Link>
              )}
              <Link
                href="/profile"
                className="text-sm font-medium text-foreground/70 transition-colors hover:text-accent"
              >
                Hi, {user.name.split(" ")[0]}
              </Link>
              <button
                onClick={logout}
                className="text-sm font-medium text-foreground/70 transition-colors hover:text-accent active:scale-95"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-4 sm:flex">
              <Link
                href="/login"
                className="text-sm font-medium text-foreground/70 transition-colors hover:text-accent"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-accent-foreground transition-all hover:bg-accent-hover active:scale-95"
              >
                Sign up
              </Link>
            </div>
          )}

          {/* This button's DOM node is the fly-to-cart animation's target
              (see cart-icon-ref.ts) — its position is read at click time,
              nothing here needs to know about that. */}
          <motion.button
            ref={setCartIconRef}
            onClick={toggleCart}
            whileTap={{ scale: 0.9 }}
            aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            <CartGlyph />
            {count > 0 && (
              // Keying on lastAddedAt remounts this badge each time an item
              // is added, replaying the pop-in spring — a cheap, reliable
              // way to get a "pulse on change" without imperative animation
              // control.
              <motion.span
                key={lastAddedAt}
                initial={{ scale: 1.6, opacity: 0.6 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-accent-foreground"
              >
                {count}
              </motion.span>
            )}
          </motion.button>
        </div>
      </div>
    </header>
  );
}

function CartGlyph() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2.5 3h2l2.6 12.1a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 2-1.6L21 8H6" />
    </svg>
  );
}
