import { supabase } from "@/lib/supabase";

const ADMIN_TOKEN_KEY = "beacon_admin_access_token";

export function setAdminAccessToken(token: string) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
  }
}

export function clearAdminAccessToken() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

export async function getAccessToken(): Promise<string | null> {
  if (typeof window !== "undefined") {
    const adminToken = window.localStorage.getItem(ADMIN_TOKEN_KEY);
    if (adminToken) return adminToken;
  }
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function signOutEverywhere() {
  clearAdminAccessToken();
  await supabase?.auth.signOut();
}
