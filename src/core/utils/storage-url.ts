import { environment } from "@/core/config/environment";

/**
 * Builds a public storage URL without touching the Supabase client.
 * Presentation code uses this instead of importing the database client.
 */
export function publicStorageUrl(bucket: string, path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = environment.supabaseUrl.replace(/\/+$/, "");
  return `${base}/storage/v1/object/public/${bucket}/${path.replace(/^\/+/, "")}`;
}
