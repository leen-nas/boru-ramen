"use client";

import { useRef } from "react";
import type { MenuItem } from "@/lib/types";
import { useCartStore } from "@/store/cart-store";
import { useFlyToCart } from "@/lib/use-fly-to-cart";
import { ChiliIcon, ClockIcon, BowlMark } from "./icons";

const SPICE_LEVELS = [1, 2, 3];

/**
 * Card hierarchy is fixed and deliberate — photo, name, description,
 * price, spice level, prep time, badge, Add to Cart, in that order,
 * every time. Don't reorder pieces per-item; consistency across the grid
 * is the point.
 *
 * Animation is calm on purpose: a card lift + deepened shadow, a bounded
 * image scale/rotate, and the "ORDER NOW" stamp fading in — all plain CSS
 * hover transitions (`group-hover:`), not JS-driven, and none of them
 * loop. The only JS-driven animation left is the one-shot fly-to-cart
 * arc, which fires once per click and isn't a hover effect at all.
 */
export function DishCard({ item }: { item: MenuItem }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const addItem = useCartStore((state) => state.addItem);
  const flyToCart = useFlyToCart();

  function handleAddToCart() {
    addItem(item);
    if (buttonRef.current) {
      flyToCart(buttonRef.current);
    }
  }

  return (
    <div
      className={`group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl ${
        item.available ? "" : "opacity-60"
      }`}
    >
      {/* Photo. object-contain (not cover) so tall/narrow shots — bottles,
          glasses — always show whole, never cropped at top/bottom; the
          surface-colored backdrop matches the photos' white backgrounds so
          the letterboxing around round dishes reads as a clean mount, not
          empty space. */}
      <div className="relative h-44 overflow-hidden bg-surface">
        {item.image ? (
          // Plain <img>, not next/image: dish photo URLs come from whatever
          // host an admin sets via the API, so the host isn't known ahead
          // of time to whitelist in next.config.ts.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:rotate-1"
          />
        ) : (
          // Tasteful branded placeholder for a dish without a photo yet —
          // a gradient wash (the one deliberate use of a gradient on the
          // site) plus the bowl mark, never a broken-image icon.
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-ink via-ink to-accent/40 text-ink-foreground/60 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:rotate-1">
            <BowlMark className="h-10 w-10" />
          </div>
        )}

        {/* "ORDER NOW" stamp — fades and settles into place on hover,
            like a stamp being pressed. A single bounded transition, not
            a loop. */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="rounded-md border-2 border-accent bg-background/90 px-3 py-1 text-xs font-bold tracking-[0.15em] text-accent uppercase opacity-0 transition-all duration-300 ease-out group-hover:rotate-[-8deg] group-hover:opacity-100 rotate-[-14deg] scale-90 group-hover:scale-100">
            Order now
          </span>
        </div>

        {!item.available && (
          <span className="absolute top-3 right-3 rounded-full bg-ink/85 px-2 py-0.5 text-xs font-medium text-ink-foreground">
            Sold out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        {/* Name */}
        <h3 className="text-sm leading-snug font-semibold text-foreground">
          {item.name}
        </h3>

        {/* Description (+ dietary tags, grouped with it — not a separate
            hierarchy tier, just supplementary facts about the dish) */}
        {item.description && (
          <div>
            <p className="line-clamp-2 text-xs leading-relaxed text-muted">
              {item.description}
            </p>
            {item.tags.length > 0 && (
              <p className="mt-1 text-[11px] tracking-wide text-muted/80 uppercase">
                {item.tags.join(" · ")}
              </p>
            )}
          </div>
        )}

        {/* Price */}
        <span className="text-sm font-semibold text-accent">
          ${item.price.toFixed(2)}
        </span>

        {/* Spice level — always shown (3 slots, filled = level) so every
            card in the grid holds the same rhythm whether a dish is
            fiery or not. */}
        <div className="flex items-center gap-2 text-xs text-muted">
          <span className="flex items-center gap-0.5">
            {SPICE_LEVELS.map((level) => (
              <ChiliIcon
                key={level}
                className={`h-3.5 w-3.5 ${
                  level <= item.spiceLevel ? "text-accent" : "text-border"
                }`}
              />
            ))}
          </span>
          <span>{spiceLabel(item.spiceLevel)}</span>
        </div>

        {/* Prep time */}
        {item.prepTimeMinutes !== null && (
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <ClockIcon className="h-3.5 w-3.5" />
            <span>~{item.prepTimeMinutes} min</span>
          </div>
        )}

        {/* Badge */}
        {item.badge && (
          <span className="inline-flex w-fit items-center rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-gold-foreground uppercase">
            {item.badge}
          </span>
        )}

        {/* Add to Cart */}
        <button
          ref={buttonRef}
          onClick={handleAddToCart}
          disabled={!item.available}
          className="mt-1.5 rounded-full bg-accent py-2 text-xs font-semibold text-accent-foreground transition-colors hover:bg-accent-hover active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-border disabled:text-muted"
        >
          {item.available ? "Add to cart" : "Currently unavailable"}
        </button>
      </div>
    </div>
  );
}

function spiceLabel(level: number): string {
  switch (level) {
    case 0:
      return "Not spicy";
    case 1:
      return "Mild";
    case 2:
      return "Medium";
    default:
      return "Hot";
  }
}
