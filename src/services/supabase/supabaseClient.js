import { createClient } from '@supabase/supabase-js';

const STORAGE_KEY_SUPABASE = 'kasm_supabase_config';
let cachedClient = null;
let currentConfig = null;

export const supabaseClientManager = {
  getConfig: () => {
    const env = import.meta.env || {};
    if (import.meta.env?.DEV) {
      try {
        const saved = localStorage.getItem(STORAGE_KEY_SUPABASE);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.url && parsed.anonKey) return parsed;
        }
      } catch {
        // Invalid development override; use environment configuration.
      }
    }
    return {
      url: env.VITE_SUPABASE_URL || '',
      anonKey: env.VITE_SUPABASE_ANON_KEY || '',
    };
  },

  saveConfig: (config) => {
    if (!import.meta.env?.DEV) {
      throw new Error('Runtime Supabase configuration is disabled in production.');
    }
    localStorage.setItem(STORAGE_KEY_SUPABASE, JSON.stringify(config));
    cachedClient = null;
    currentConfig = config;
  },

  isConfigured: () => {
    const { url, anonKey } = supabaseClientManager.getConfig();
    return Boolean(url?.startsWith('https://') && anonKey);
  },

  getClient: () => {
    const config = supabaseClientManager.getConfig();
    if (!config.url?.startsWith('https://') || !config.anonKey) return null;

    if (!cachedClient || JSON.stringify(currentConfig) !== JSON.stringify(config)) {
      cachedClient = createClient(config.url, config.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storageKey: 'kasm-supabase-auth',
          storage: typeof window === 'undefined' ? undefined : window.sessionStorage,
        },
      });
      currentConfig = config;
    }
    return cachedClient;
  },

  testConnection: async (customUrl, customKey) => {
    const config = supabaseClientManager.getConfig();
    const url = customUrl || config.url;
    const anonKey = customKey || config.anonKey;
    if (!url?.startsWith('https://') || !anonKey) {
      return { success: false, message: 'A valid Supabase URL and anon key are required.' };
    }

    try {
      const client = createClient(url, anonKey);
      const started = performance.now();
      const { error } = await client.from('insights').select('id', { count: 'exact', head: true });
      const latencyMs = Math.round(performance.now() - started);
      if (error) {
        return {
          success: false,
          latencyMs,
          message: `Connected, but the foundation migration is missing or inaccessible: ${error.message}`,
        };
      }
      return { success: true, connected: true, latencyMs, message: `Connected (${latencyMs}ms).` };
    } catch (error) {
      return { success: false, message: `Connection failed: ${error.message}` };
    }
  },

  uploadAsset: async (bucketName, file, destinationPath) => {
    const client = supabaseClientManager.getClient();
    if (!client) throw new Error('Supabase is not configured.');
    const { data, error } = await client.storage
      .from(bucketName)
      .upload(destinationPath, file, { cacheControl: '3600', upsert: false });
    if (error) throw error;
    const { data: publicData } = client.storage.from(bucketName).getPublicUrl(data.path);
    return { path: data.path, publicUrl: publicData.publicUrl };
  },

  getSupabaseSchemaSQL: () => `-- Schema generation has moved to versioned migrations.
-- Apply: supabase/migrations/202610120001_foundation.sql
-- Do not recreate the former permissive prototype policies.`,
};
