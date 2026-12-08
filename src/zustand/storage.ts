import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import type { StateStorage } from "zustand/middleware";

const isServer = Platform.OS === "web" && typeof window === "undefined";

const serverStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

export const appStorage: StateStorage = isServer ? serverStorage : AsyncStorage;
