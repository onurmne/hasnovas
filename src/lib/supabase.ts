import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConfigured: boolean;
}

// Env degerlerindeki tirnak, bosluk ve satir sonu gibi hatalari temizler.
function cleanEnv(value: unknown): string {
  return String(value ?? '')
    .trim()
    .replace(/^["'`]+|["'`]+$/g, '')
    .trim();
}

function normalizeUrl(value: string): string {
  if (!value) return '';
  let url = value.replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  return url;
}

const envUrl = normalizeUrl(cleanEnv(import.meta.env.VITE_SUPABASE_URL));
const envKey = cleanEnv(import.meta.env.VITE_SUPABASE_ANON_KEY);

const envValid = envUrl.startsWith('https://') && envKey.length > 20;

if (!envValid) {
  console.error(
    '[Hashnova] Supabase environment variables are missing or invalid. Supabase features are disabled.'
  );
}

export const supabaseConfig: SupabaseConfig = {
  url: envUrl,
  anonKey: envKey,
  isConfigured: envValid,
};

export const supabase: SupabaseClient | null = supabaseConfig.isConfigured
  ? createClient(supabaseConfig.url, supabaseConfig.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

// Teshis icin: Console'da hangi projeye baglandigi gorunur (key gosterilmez).
console.info('[Hashnova] Supabase', {
  baglanti: supabaseConfig.isConfigured ? 'ACIK' : 'KAPALI (yerel mod)',
  host: supabaseConfig.url.replace(/^https?:\/\//, ''),
  envKullanildi: envValid,
});
