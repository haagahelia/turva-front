import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { briefingItems } from "../mockData";
import { createThemeSlice, StoreState } from "./themeSlice";
import { createLanguageSlice, LanguageSlice } from "./languageSlice";
import { createOnboardingSlice, OnboardingSlice } from "./onboardingSlice";
import { createGameProgressSlice, GameProgressSlice } from "./gameProgressSlice";

export const useThemeStore = create<StoreState>()(
  persist(
    (...a) => ({
      ...createThemeSlice(...a),
    }),
    {
      name: "theme-storage", // storage key
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export const useLanguageStore = create<LanguageSlice>()(
  persist(
    (...a) => ({
      ...createLanguageSlice(...a),
    }),
    {
      name: "language-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export const useGameProgressStore = create<GameProgressSlice>()(
  persist(
    (...a) => ({
      ...createGameProgressSlice(...a),
    }),
    {
      name: "game-progress-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export const useOnboardingStore = create<OnboardingSlice>()(
  persist(
    (...a) => ({
      ...createOnboardingSlice(...a),
    }),
    {
      name: "onboarding-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

type SafetyState = {
  completed: string[];
  readCount: number;
  markCompleted: (route: string) => void;
  resetSafety: () => void;
  initializeReadCount: () => void;
};

const isValidBriefingRoute = (route: string) =>
  route.includes("safety-info?itemId=") &&
  briefingItems[0].fi.some((item) => route.includes(`itemId=${item.id}`));

export const useSafetyStore = create<SafetyState>()(
  persist(
    (set, get) => ({
      completed: [],
      readCount: 0,
      markCompleted: (route) =>
        set((state) => {
          const isCurrentlyCompleted = state.completed.includes(route);
          const newCompleted = isCurrentlyCompleted
            ? state.completed.filter((item) => item !== route)
            : [...state.completed, route];

          return {
            completed: newCompleted,
            readCount: newCompleted.filter(isValidBriefingRoute).length,
          };
        }),
      resetSafety: () => set({ completed: [], readCount: 0 }),
      initializeReadCount: () =>
        set((state) => ({
          readCount: state.completed.filter(isValidBriefingRoute).length,
        })),
    }),
    {
      name: "safety-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
