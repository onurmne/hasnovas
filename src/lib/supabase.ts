import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConfigured: boolean;
}

const FALLBACK_SUPABASE_URL = 'https://mraiolqekohyzjynvuth.supabase.co';
const FALLBACK_SUPABASE_ANON_KEY = 'sb_publishable_0HOaWlpUEHlHfl7bJtCgLw_yXqIXxpY';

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
  console.warn(
    '[Hashnova] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY eksik ya da gecersiz. Yedek Supabase projesi kullaniliyor.'
  );
}

const rawUrl = envValid ? envUrl : FALLBACK_SUPABASE_URL;
const rawAnonKey = envValid ? envKey : FALLBACK_SUPABASE_ANON_KEY;

export const supabaseConfig: SupabaseConfig = {
  url: rawUrl,
  anonKey: rawAnonKey,
  isConfigured: Boolean(rawUrl.startsWith('https://') && rawAnonKey.length > 20),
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
