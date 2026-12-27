import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  AUTH_STORAGE_KEY,
  clearAuthCookies,
  setAuthCookies,
} from "@/lib/auth-storage";
import type { AuthUser } from "@/types";

type AuthState = {
  token: string | null;
  user: AuthUser | null;
  // False until localStorage has been read, so pages can show a skeleton
  // instead of flashing the logged-out UI on first load.
  isHydrated: boolean;
  setSession: (token: string, user: AuthUser) => void;
  updateUser: (partial: Partial<AuthUser>) => void;
  setHydrated: (value: boolean) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isHydrated: false,

      setSession: (token, user) => {
        // Keep the middleware cookies in sync whenever we log in.
        setAuthCookies(token, user.role);
        set({ token, user });
      },

      updateUser: (partial) => {
        const current = get().user;
        if (!current) return;
        const nextUser = { ...current, ...partial };
        const token = get().token;
        if (token) setAuthCookies(token, nextUser.role);
        set({ user: nextUser });
      },

      setHydrated: (value) => set({ isHydrated: value }),

      logout: () => {
        clearAuthCookies();
        set({ token: null, user: null });
      },
    }),
    {
      name: AUTH_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      // We call persist.rehydrate() ourselves inside a client effect so the
      // server render and first client render both start logged out.
      skipHydration: true,
      partialize: (state) => ({ token: state.token, user: state.user }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
