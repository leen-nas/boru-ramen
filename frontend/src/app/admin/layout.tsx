"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { AdminNav } from "@/components/admin-nav";

/**
 * Guards the whole /admin section: only "staff" or "admin" get past this
 * point, everyone else is redirected home. Checked here (once, in the
 * layout) rather than repeated in every page under it.
 *
 * The one subtlety: the auth store is persisted to localStorage, which
 * zustand only rehydrates once this runs in the browser — on the very
 * first render (including the server-rendered HTML for this client
 * component), `user` is still `null` even for an already-logged-in staff
 * member, because localStorage hasn't been read yet. Redirecting on that
 * first render would boot a legitimate admin straight back to "/" before
 * their session ever loads. `useAuthStore.persist.hasHydrated()` (plus
 * its `onFinishHydration` callback) is what tells us rehydration has
 * actually finished, so the redirect decision only happens once we truly
 * know who's logged in.
 *
 * `useAuthStore.persist` is itself only defined in a browser — during
 * Next's server-side static prerendering there's no `window` for
 * zustand's persist middleware to attach to, so `.persist` is `undefined`
 * there and calling `.hasHydrated()` on it crashes the build. Optional-
 * chaining with a `true` fallback treats "no persist API available" as
 * "nothing to wait for," which is also just correct: on the server there
 * is no localStorage to rehydrate from in the first place.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [hasHydrated, setHasHydrated] = useState(
    () => useAuthStore.persist?.hasHydrated?.() ?? true,
  );

  useEffect(() => {
    if (hasHydrated) return;
    return useAuthStore.persist?.onFinishHydration?.(() => setHasHydrated(true));
  }, [hasHydrated]);

  const isStaffOrAdmin = user?.role === "staff" || user?.role === "admin";

  useEffect(() => {
    if (hasHydrated && !isStaffOrAdmin) {
      router.replace("/");
    }
  }, [hasHydrated, isStaffOrAdmin, router]);

  if (!hasHydrated || !isStaffOrAdmin) {
    // Either still figuring out who's logged in, or actively redirecting
    // — either way, render nothing rather than a flash of admin content
    // (or a flash of "redirecting…") a customer would never need to see.
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
      <div className="mb-8">
        <span className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
          Staff area
        </span>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
          Boru Ramen Admin
        </h1>
      </div>
      <AdminNav />
      <div className="pt-8">{children}</div>
    </div>
  );
}
