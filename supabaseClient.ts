import { createClient } from '@supabase/supabase-js';

// NOTE: In a real deployment, these should be environment variables.
// Users must replace these with their own project details.
const SUPABASE_URL = 'VOTRE_URL_ICI';
const SUPABASE_ANON_KEY = 'VOTRE_KEY_ICI';

// Validate URL to prevent "Failed to construct 'URL'" errors
const isValidUrl = (urlString: string) => {
  try {
    new URL(urlString);
    return true;
  } catch (e) {
    return false;
  }
};

// If the URL is the default placeholder or invalid, use a safe dummy URL so the app doesn't crash on boot.
// The crmService checks isSupabaseConfigured() before attempting any network requests.
const clientUrl = isValidUrl(SUPABASE_URL) ? SUPABASE_URL : 'https://placeholder.supabase.co';

export const supabase = createClient(clientUrl, SUPABASE_ANON_KEY);

// Helper to check if configured
export const isSupabaseConfigured = () => {
  return isValidUrl(SUPABASE_URL) && SUPABASE_URL !== 'VOTRE_URL_ICI' && SUPABASE_ANON_KEY !== 'VOTRE_KEY_ICI';
};