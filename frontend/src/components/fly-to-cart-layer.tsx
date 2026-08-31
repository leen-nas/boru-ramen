"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useFlyStore } from "@/store/fly-store";

/**
 * Renders the small emoji bubble that arcs from a dish card to the header
 * cart icon after "Add to cart". Mounted once in the root layout so it
 * overlays the whole viewport regardless of which card triggered it.
 */
export function FlyToCartLayer() {
  const flights = useFlyStore((state) => state.flights);
  const land = useFlyStore((state) => state.land);

  return (
    <div className="pointer-events-none fixed inset-0 z-100">
      <AnimatePresence>
        {flights.map((flight) => {
          // Arc the midpoint upward relative to the straight LINE between
          // the two points — not relative to whichever point is higher.
          // The cart icon sits near the top of the page, so `to.y` is
          // almost always the smaller of the two; anchoring the peak to
          // `min(from, to) - 90` therefore sent every single flight
          // rocketing off the TOP of the viewport (well above y=0) before
          // it could even reach the halfway point. That's what read as
          // "flies straight up [and disappears]" instead of arcing into
          // the cart — most of the 0.7s was happening off-screen.
          const midX = (flight.from.x + flight.to.x) / 2;
          const midY = Math.max(
            (flight.from.y + flight.to.y) / 2 - 70,
            8, // clamp so the peak never leaves the visible viewport
          );

          return (
            <motion.div
              key={flight.id}
              // A plain accent-colored dot — no emoji, no icon — reads
              // clean and is unmistakably "this dish, headed to the cart"
              // without needing any content inside it.
              className="fixed top-0 left-0 h-4 w-4 rounded-full bg-accent shadow-lg"
              initial={{ x: flight.from.x, y: flight.from.y, opacity: 1, scale: 1 }}
              animate={{
                // x and y both get the same 3-keyframe shape (start, arc
                // midpoint, end) on purpose — mixing a plain end value for
                // x with a keyframe array for y made the two properties
                // progress on different implicit segment timings, which
                // is what made the path read as mostly-vertical-then-snap
                // rather than a smooth diagonal arc.
                x: [flight.from.x, midX, flight.to.x],
                y: [flight.from.y, midY, flight.to.y],
                opacity: [1, 1, 0],
                scale: [1, 1.1, 0.4],
              }}
              transition={{
                duration: 0.7,
                ease: "easeInOut",
                times: [0, 0.5, 1],
              }}
              onAnimationComplete={() => land(flight.id)}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}
