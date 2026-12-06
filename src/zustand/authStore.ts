import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { getCurrentUser, toUser } from "../api/auth";
import { ApiError } from "../api/client";
import { AuthState, User } from "../types/auth";

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      status: "unknown",
      isLoggedIn: false,
      isOnboardingComplete: false,
      isHydrated: false,
      isLoading: false,
      error: null,

      login: (token: string, user: User | null = null) => {
        set({
          token,
          user,
          status: "authenticated",
          isLoggedIn: true,
          error: null,
        });
      },

      // Logout
      logout: () => {
        set({
          token: null,
          user: null,
          status: "unauthenticated",
          isLoggedIn: false,
          error: null,
          isLoading: false,
        });
      },

      setUser: (user: User) => {
        set({ user });
      },

      refreshUser: async () => {
        const { token } = get();
        if (!token) return null;

        try {
          const profile = await getCurrentUser(token);
          if (get().token !== token) return null;
          const user = toUser(profile);
          set({ user });
          return user;
        } catch (err) {
          if (err instanceof ApiError && err.isUnauthorized && get().token === token) {
            get().logout();
          }
          return null;
        }
      },

      setLoading: (isLoading: boolean) => {
        set({ isLoading });
      },

      setError: (error: string | null) => {
        set({ error });
      },

      setIsHydrated: (value: boolean) => {
        set({ isHydrated: value });
      },

      completeOnboarding: () => {
        set({ isOnboardingComplete: true });
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => AsyncStorage),

      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isOnboardingComplete: state.isOnboardingComplete,
      }),

      onRehydrateStorage: () => (state, error) => {
        if (error || !state) {
          useAuthStore.setState({ isHydrated: true, status: "unauthenticated" });
          return;
        }

        if (state.token) {
          state.login(state.token, state.user);
        } else {
          state.logout();
        }

        state.setIsHydrated(true);
      },
    },
  ),
);
