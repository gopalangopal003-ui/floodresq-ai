import { createClient } from "@supabase/supabase-js";

// ---------------------------------------------------------------------------
// Supabase connection
// ---------------------------------------------------------------------------
// These two values come from your Supabase project settings and must be put
// into a local ".env" file (copy .env.example -> .env and fill them in).
// If they are missing, the app does NOT crash — it simply runs in
// "offline/demo mode" using data/demoData.js instead. This is intentional
// so the hackathon demo always works, even without internet or Supabase set up.

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const TABLE = "emergency_requests";

/**
 * Insert a new emergency request into Supabase.
 * Returns { data, error } — error is always a friendly string, never a raw
 * Supabase/Postgres error object, so pages can show it directly to users.
 */
export async function createEmergencyRequest(payload) {
  if (!isSupabaseConfigured) {
    return { data: null, error: "offline" };
  }

  try {
    const { data, error } = await supabase
      .from(TABLE)
      .insert([payload])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (err) {
    console.error("Supabase insert failed:", err);
    return {
      data: null,
      error: "We couldn't save your report to the server right now. It has been kept on this device instead.",
    };
  }
}

/**
 * Fetch all emergency requests, most recent first.
 */
export async function fetchEmergencyRequests() {
  if (!isSupabaseConfigured) {
    return { data: null, error: "offline" };
  }

  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (err) {
    console.error("Supabase fetch failed:", err);
    return {
      data: null,
      error: "We couldn't load live emergencies from the server. Showing local data instead.",
    };
  }
}

/**
 * Update the status of a single emergency request (Pending / Assigned / etc).
 */
export async function updateEmergencyStatus(id, status) {
  if (!isSupabaseConfigured) {
    return { data: null, error: "offline" };
  }

  try {
    const { data, error } = await supabase
      .from(TABLE)
      .update({ status })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (err) {
    console.error("Supabase status update failed:", err);
    return {
      data: null,
      error: "We couldn't update the status on the server. The change was kept locally only.",
    };
  }
}
