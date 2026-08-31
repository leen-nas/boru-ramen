import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser } from "@/lib/types";

/**
 * Auth token storage: localStorage vs. an httpOnly cookie
 * -----------------------------------------------------------
 * This stores the JWT in localStorage (via zustand's `persist`, which just
 * wraps localStorage under the hood). That's the simple option: no server
 * involved, works great for a client-rendered flow like this one, and is
 * what we're using here.
 *
 * The tradeoff: JS can read localStorage, so if this site ever had an XSS
 * bug (a malicious script sneaking onto the page), that script could steal
 * the token. An httpOnly cookie can't be read by JS at all, which closes
 * that hole — but it requires the token to be *set by a server response*,
 * which here would mean routing auth through a Next.js Route Handler that
 * proxies to the NestJS backend (since the backend is a separate origin),
 * plus CSRF protection since cookies are sent automatically on every
 * request. That's the right move before this goes to production; it's
 * more machinery than a first-pass student project needs.
 */
interface AuthState {
  token: string | null;
  user: AuthUser | null;
  setAuth: (token: string, user: AuthUser) => void;
  // Merges a partial profile update (e.g. after editing name/phone on
  // /profile) into the persisted user, so the rest of the app — the
  // header greeting, checkout's "do we already have a phone" check —
  // reflects it immediately without a re-login.
  updateUser: (patch: Partial<AuthUser>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      updateUser: (patch) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...patch } : state.user,
        })),
      logout: () => set({ token: null, user: null }),
    }),
    { name: "boru-ramen-auth" },
  ),
);
