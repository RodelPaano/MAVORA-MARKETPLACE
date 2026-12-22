import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import { environment, isSupabaseConfigured } from "@/core/config/environment";

const isServer = Platform.OS === "web" && typeof window === "undefined";
const isWeb = Platform.OS === "web";

// SecureStore rejects values larger than ~2 KB on some Android versions.
// Split the Supabase session JSON into small chunks and keep a count key.
const CHUNK_SIZE = 1800;

async function deleteSecureChunks(key: string) {
  if (isWeb) return;
  try {
    const meta = await SecureStore.getItemAsync(`${key}.meta`);
    const count = meta ? Number.parseInt(meta, 10) : 0;
    if (Number.isFinite(count) && count > 0) {
      for (let index = 0; index < count; index += 1) {
        await SecureStore.deleteItemAsync(`${key}.${index}`);
      }
    }
    await SecureStore.deleteItemAsync(`${key}.meta`);
  } catch {
    // Best effort cleanup; AsyncStorage is still cleared by the caller.
  }
}

/**
 * Session storage adapter.
 *
 * Native: Supabase auth tokens are stored in the OS secure keystore
 * (expo-secure-store), chunked to respect the SecureStore size limit.
 * Web: falls back to AsyncStorage (localStorage). Server rendering returns null.
 * Existing AsyncStorage sessions are still read so users are not logged out.
 */
const sessionStorageAdapter = {
  getItem: async (key: string) => {
    if (isServer) return null;
    if (!isWeb) {
      try {
        const meta = await SecureStore.getItemAsync(`${key}.meta`);
        if (meta) {
          const count = Number.parseInt(meta, 10);
          if (Number.isFinite(count) && count > 0) {
            const chunks: string[] = [];
            for (let index = 0; index < count; index += 1) {
              const chunk = await SecureStore.getItemAsync(`${key}.${index}`);
              if (chunk === null) break;
              chunks.push(chunk);
            }
            if (chunks.length === count) return chunks.join("");
          }
        }
      } catch {
        // Fall back to AsyncStorage when SecureStore is unavailable.
      }
    }
    return AsyncStorage.getItem(key);
  },
  setItem: async (key: string, value: string) => {
    if (isServer) return;
    if (!isWeb) {
      try {
        await deleteSecureChunks(key);
        const chunks: string[] = [];
        for (let index = 0; index < value.length; index += CHUNK_SIZE) {
          chunks.push(value.slice(index, index + CHUNK_SIZE));
        }
        for (let index = 0; index < chunks.length; index += 1) {
          await SecureStore.setItemAsync(`${key}.${index}`, chunks[index]);
        }
        await SecureStore.setItemAsync(`${key}.meta`, String(chunks.length));
        await AsyncStorage.removeItem(key);
        return;
      } catch {
        // Fall back to AsyncStorage when SecureStore is unavailable.
      }
    }
    return AsyncStorage.setItem(key, value);
  },
  removeItem: async (key: string) => {
    if (isServer) return;
    await deleteSecureChunks(key);
    return AsyncStorage.removeItem(key);
  },
};

export const supabase = isSupabaseConfigured
  ? createClient(environment.supabaseUrl, environment.supabaseAnonKey, {
      auth: {
        storage: sessionStorageAdapter,
        autoRefreshToken: !isServer,
        persistSession: !isServer,
        detectSessionInUrl: !isServer,
      },
    })
  : null;
