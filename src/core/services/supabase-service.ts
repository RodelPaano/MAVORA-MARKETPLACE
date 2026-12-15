import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';

import { RateLimitExceededError, mapError } from '../errors/app-error';
import { AppRateLimits } from '../network/rate-limiter';
import { supabase } from '../supabase/supabase_client';

/**
 * Thin, single-source-of-truth wrapper around the Supabase client.
 * Every datasource goes through this instead of touching the client directly,
 * so there is one place to add logging, throttling, or a test double.
 */

export function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

// ─────────────────────────────────────────
// AUTH
// ─────────────────────────────────────

/**
 * Cached id of the signed-in user. The JS SDK has no synchronous
 * `currentUser`, so we mirror the Dart wrapper by tracking auth changes.
 */
let cachedUserId: string | null = null;

if (supabase) {
  void supabase.auth.getSession().then(({ data }) => {
    cachedUserId = data.session?.user.id ?? null;
  });
  supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
    cachedUserId = session?.user.id ?? null;
  });
}

/** Last known user id. Synchronous; may be stale before the first session load. */
export function currentUserId(): string | null {
  return cachedUserId;
}

export async function currentUser(): Promise<User | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  if (error) throw mapError(error);
  return data.user;
}

export async function currentSession(): Promise<Session | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) throw mapError(error);
  return data.session;
}

export async function requireUserId(): Promise<string> {
  const session = await currentSession();
  const id = session?.user.id ?? null;
  if (!id) throw mapError(new Error('not authenticated'));
  cachedUserId = id;
  return id;
}

// ─────────────────────────────────────────
// DATABASE
// ─────────────────────────────────────

export function fromTable(table: string) {
  return requireSupabase().from(table);
}

/**
 * Runs an RPC through the global request guard.
 *
 * Enforces a generous per-user ceiling across ALL RPC calls, then forwards to
 * Supabase. Datasources should prefer this over calling `rpc` directly so the
 * throttle is applied in one place.
 */
export function guardedRpc(functionName: string, params?: Record<string, unknown>) {
  const client = requireSupabase();
  if (!AppRateLimits.globalRpc.tryRegister(cachedUserId ?? 'anon')) {
    throw RateLimitExceededError();
  }
  return client.rpc(functionName, params);
}

// ─────────────────────────────────────────
// STORAGE
// ─────────────────────────────────────

export function storageBucket(bucket: string) {
  return requireSupabase().storage.from(bucket);
}

export function publicImageUrl(bucket: string, path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return storageBucket(bucket).getPublicUrl(path).data.publicUrl;
}

export async function createSignedUrl(bucket: string, path: string, expiresInSeconds: number): Promise<string> {
  const { data, error } = await storageBucket(bucket).createSignedUrl(path, expiresInSeconds);
  if (error) throw mapError(error);
  return data.signedUrl;
}

export async function downloadImage(bucket: string, path: string): Promise<Uint8Array> {
  const { data } = await storageBucket(bucket).download(path);
  if (!data) {
    throw new Error('Failed to download file');
  }
  const arrayBuffer = await data.arrayBuffer();
  return new Uint8Array(arrayBuffer);
}