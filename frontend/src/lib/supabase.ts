import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** `null` until the two VITE_SUPABASE_* variables are set; then Google and email sign-in work like Glamora. */
export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey, { auth: { flowType: "pkce" } }) : null;

/** Role picked on the sign-up screen, remembered across the trip to Google or the inbox. */
export const PENDING_ROLE = "youneedthis.pending-role";
