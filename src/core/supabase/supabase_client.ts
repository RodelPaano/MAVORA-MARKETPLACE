import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

import { environment, isSupabaseConfigured } from "@/core/config/environment";

const isServer = Platform.OS === "web" && typeof window === "undefined";

const customStorage = {
  getItem: async (key: string) => {
    if (isServer) return null;
    return AsyncStorage.getItem(key);
  },
  setItem: async (key: string, value: string) => {
    if (isServer) return;
    return AsyncStorage.setItem(key, value);
  },
  removeItem: async (key: string) => {
    if (isServer) return;
    return AsyncStorage.removeItem(key);
  },
};

export const supabase = isSupabaseConfigured
  ? createClient(environment.supabaseUrl, environment.supabaseAnonKey, {
      auth: {
        storage: customStorage,
        autoRefreshToken: !isServer,
        persistSession: !isServer,
        detectSessionInUrl: !isServer,
      },
    })
  : null;

