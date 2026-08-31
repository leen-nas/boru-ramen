"use client";

import { useFlyStore } from "@/store/fly-store";
import { cartIconRef } from "./cart-icon-ref";

const BUBBLE_RADIUS = 16;

function centerOf(rect: DOMRect) {
  return {
    x: rect.left + rect.width / 2 - BUBBLE_RADIUS,
    y: rect.top + rect.height / 2 - BUBBLE_RADIUS,
  };
}

/** Launches the little accent-dot bubble from `sourceEl` toward the cart icon. */
export function useFlyToCart() {
  const launch = useFlyStore((state) => state.launch);

  return function flyToCart(sourceEl: HTMLElement) {
    const cartEl = cartIconRef.current;
    if (!cartEl) return; // header hasn't mounted its ref yet — skip the flourish, cart still updates

    const cartRect = cartEl.getBoundingClientRect();
    // A width/height of 0 means the element isn't actually laid out yet
    // (e.g. hidden, or read before first paint) — its rect would be
    // {0,0,0,0}, which would send the bubble flying toward the page's
    // top-left corner instead of the real cart icon. Skip rather than
    // launch toward a meaningless coordinate.
    if (cartRect.width === 0 && cartRect.height === 0) return;

    launch({
      from: centerOf(sourceEl.getBoundingClientRect()),
      to: centerOf(cartRect),
    });
  };
}
