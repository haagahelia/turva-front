import { DarkTheme, LightTheme } from "@/constants/theme";

import { useThemeStore } from "@/src/zustand/store";
import { useTimeStore } from "@/src/zustand/timeStore";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppState } from "react-native";
import { useEffect } from "react";
import { useAuthStore } from "@/src/zustand/authStore";
import { ToastProvider } from "@/src/components/ToastProvider";

export default function RootLayout() {
  // Checking the theme state and conditionally setting the theme and passing it to the PaperProvider
  const currentThemeState = useThemeStore((state) => state.theme);
  const paperTheme = currentThemeState === "light" ? LightTheme : DarkTheme;
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const onboardingDone = useAuthStore((s) => s.isOnboardingComplete);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const token = useAuthStore((s) => s.token);

  //Logic for time tracking
  useEffect(() => {
    useTimeStore.getState().startSession();

    const timeTracking = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        useTimeStore.getState().startSession();
      } else {
        useTimeStore.getState().stopSession();
      }
    });

    return () => timeTracking.remove();
  }, []);


  useEffect(() => {
    if (!isHydrated) return;

    const refresh = () => {
      const { refreshUser } = useAuthStore.getState();
      if (token) void refreshUser();
    };

    refresh();

    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => sub.remove();
  }, [isHydrated, token]);
  // SafeAreaProvider is used to ensure that the content is displayed within the safe area of the device
  // Each screen should be wrapped in a SafeAreaView

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <PaperProvider theme={paperTheme}>
        <ToastProvider>
          <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Protected guard={!onboardingDone}>
              <Stack.Screen
                name="(onboarding)"
                options={{ headerShown: false }}
                />
            </Stack.Protected>
            <Stack.Protected guard={onboardingDone && !isLoggedIn}>
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            </Stack.Protected>
            <Stack.Protected guard={isLoggedIn}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            </Stack.Protected>
          </Stack>
        </ToastProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
