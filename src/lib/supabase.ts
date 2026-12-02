import { createClient, SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://lpugjizmltvtnnegzqhk.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_yi4rn-tQCJxQqdQhfldeKA_Yts1W8Ae';

const urlValue = String(SUPABASE_URL).trim();
const anonKeyValue = String(SUPABASE_ANON_KEY).trim();

export const isSupabaseConfigured =
  urlValue !== 'YOUR_SUPABASE_URL' &&
  anonKeyValue !== 'YOUR_SUPABASE_ANON_KEY' &&
  urlValue.startsWith('http') &&
  anonKeyValue.length > 0;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(urlValue, anonKeyValue)
  : null;
