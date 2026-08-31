"use client";

import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

// A small fade + rise on every route change, instead of pages just
// snapping in. Keyed on pathname so each navigation gets a fresh mount
// (and therefore replays `initial` -> `animate`) without needing
// AnimatePresence/exit animations — Next's App Router already unmounts
// the previous page's tree when the route changes, so there's nothing to
// coordinate an exit with here.
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="flex flex-1 flex-col"
    >
      {children}
    </motion.div>
  );
}
