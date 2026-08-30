import { createClient } from '@supabase/supabase-js';

const STORAGE_KEY_SUPABASE = 'kasm_supabase_config';

let cachedClient = null;
let currentConfig = null;

export const supabaseClientManager = {
  /**
   * Get the stored or environment-based Supabase configuration
   */
  getConfig: () => {
    const env = import.meta.env || {};
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SUPABASE);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.url && parsed.anonKey) {
          return parsed;
        }
      }
    } catch {}

    return {
      url: env.VITE_SUPABASE_URL || '',
      anonKey: env.VITE_SUPABASE_ANON_KEY || '',
    };
  },

  /**
   * Save configuration to localStorage and update client
   */
  saveConfig: (config) => {
    localStorage.setItem(STORAGE_KEY_SUPABASE, JSON.stringify(config));
    cachedClient = null; // force re-instantiation
    currentConfig = config;
  },

  /**
   * Returns true if valid Supabase credentials have been configured
   */
  isConfigured: () => {
    const config = supabaseClientManager.getConfig();
    return Boolean(config.url && config.anonKey && config.url.startsWith('https://'));
  },

  /**
   * Returns initialized Supabase client or null if not yet configured
   */
  getClient: () => {
    const config = supabaseClientManager.getConfig();
    if (!config.url || !config.anonKey || !config.url.startsWith('https://')) {
      return null;
    }

    if (!cachedClient || JSON.stringify(currentConfig) !== JSON.stringify(config)) {
      try {
        cachedClient = createClient(config.url, config.anonKey, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
          },
        });
        currentConfig = config;
      } catch (err) {
        console.warn('[SupabaseClient] Initialization error:', err);
        return null;
      }
    }

    return cachedClient;
  },

  /**
   * Perform a lightweight healthcheck ping to verify Supabase connectivity
   */
  testConnection: async (customUrl, customKey) => {
    const url = customUrl || supabaseClientManager.getConfig().url;
    const key = customKey || supabaseClientManager.getConfig().anonKey;

    if (!url || !key || !url.startsWith('https://')) {
      return {
        success: false,
        message: 'Please provide a valid Supabase Project URL (e.g. https://xyzcompany.supabase.co) and Anon Key.',
      };
    }

    try {
      const testClient = createClient(url, key);
      // Query settings table or perform a lightweight count
      const startTime = performance.now();
      const { data, error } = await testClient
        .from('insights')
        .select('id', { count: 'exact', head: true });

      const durationMs = Math.round(performance.now() - startTime);

      if (error && error.code !== 'PGRST116') {
        // Table might not exist yet, check if auth service responds
        const { error: authErr } = await testClient.auth.getSession();
        if (authErr && authErr.status >= 500) {
          return {
            success: false,
            message: `Supabase server responded with error: ${authErr.message}`,
          };
        }

        return {
          success: true,
          connected: true,
          tablesPending: true,
          latencyMs: durationMs,
          message: `Connected to Supabase Project (${durationMs}ms latency). Database tables need to be created using the SQL script.`,
        };
      }

      return {
        success: true,
        connected: true,
        tablesPending: false,
        latencyMs: durationMs,
        message: `Successfully connected to Supabase PostgreSQL Database (${durationMs}ms latency).`,
      };
    } catch (err) {
      return {
        success: false,
        message: `Connection failed: ${err?.message || 'Network error or invalid Supabase URL/Key'}`,
      };
    }
  },

  /**
   * Uploads an asset (image/PDF) to Supabase Storage bucket
   */
  uploadAsset: async (bucketName, file, destinationPath) => {
    const client = supabaseClientManager.getClient();
    if (!client) {
      throw new Error('Supabase client is not connected.');
    }

    const { data, error } = await client.storage
      .from(bucketName)
      .upload(destinationPath, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) throw error;

    const { data: publicUrlData } = client.storage
      .from(bucketName)
      .getPublicUrl(destinationPath);

    return {
      path: data.path,
      publicUrl: publicUrlData.publicUrl,
    };
  },

  /**
   * Generates comprehensive, copy-paste ready PostgreSQL DDL migration script for Supabase SQL Editor
   */
  getSupabaseSchemaSQL: () => {
    return `-- ==============================================================================
-- KASM & Co. Chartered Accountants - Supabase PostgreSQL Database Schema
-- Run this in your Supabase Project Dashboard > SQL Editor > New Query > Run
-- ==============================================================================

-- 1. CONSULTATIONS TABLE (Client advisory inquiries & scheduling)
CREATE TABLE IF NOT EXISTS public.consultations (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  company TEXT,
  service_interested_in TEXT NOT NULL,
  preferred_date TEXT,
  preferred_time TEXT,
  message TEXT,
  status TEXT DEFAULT 'New' CHECK (status IN ('New', 'Under Review', 'Scheduled', 'Completed', 'Archived')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for speedy searching and status filtering
CREATE INDEX IF NOT EXISTS idx_consultations_status ON public.consultations(status);
CREATE INDEX IF NOT EXISTS idx_consultations_created_at ON public.consultations(created_at DESC);

-- 2. SUBSCRIBERS TABLE (Weekly Financial Brief newsletter distribution list)
CREATE TABLE IF NOT EXISTS public.subscribers (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Unsubscribed')),
  source TEXT DEFAULT 'Website Form',
  subscribed_at TIMESTAMPTZ DEFAULT NOW(),
  unsubscribed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_subscribers_email ON public.subscribers(email);
CREATE INDEX IF NOT EXISTS idx_subscribers_status ON public.subscribers(status);

-- 3. INSIGHTS TABLE (Financial publications, tax analysis, GST rulings & corporate frameworks)
CREATE TABLE IF NOT EXISTS public.insights (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  author TEXT NOT NULL,
  status TEXT DEFAULT 'Published' CHECK (status IN ('Draft', 'Published', 'Archived')),
  publish_at TIMESTAMPTZ DEFAULT NOW(),
  read_time TEXT DEFAULT '5 min read',
  cover_image TEXT,
  tags TEXT[] DEFAULT '{}',
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_insights_slug ON public.insights(slug);
CREATE INDEX IF NOT EXISTS idx_insights_status ON public.insights(status);
CREATE INDEX IF NOT EXISTS idx_insights_publish_at ON public.insights(publish_at DESC);

-- 4. NEWSLETTERS TABLE (Curated briefings & email broadcasts via Resend API)
CREATE TABLE IF NOT EXISTS public.newsletters (
  id TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  preview_text TEXT,
  content_html TEXT NOT NULL,
  content_text TEXT,
  status TEXT DEFAULT 'Draft' CHECK (status IN ('Draft', 'Scheduled', 'Sent')),
  scheduled_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  recipient_count INTEGER DEFAULT 0,
  open_rate INTEGER DEFAULT 0,
  click_rate INTEGER DEFAULT 0,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_newsletters_status ON public.newsletters(status);

-- 5. MEDIA ASSETS TABLE
CREATE TABLE IF NOT EXISTS public.media (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  size TEXT DEFAULT '1.2 MB',
  category TEXT DEFAULT 'General',
  file_path TEXT,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. APP SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.app_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. STAFF MEMBERS & RBAC AUTHORIZATION TABLE
CREATE TABLE IF NOT EXISTS public.staff_members (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Associate CA' CHECK (role IN ('Managing Partner', 'Senior Partner', 'Associate CA')),
  avatar_url TEXT,
  status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pre-seed Managing Partner
INSERT INTO public.staff_members (id, email, name, role, created_at)
VALUES ('usr_admin_01', 'anshuagrawal437@gmail.com', 'Anshu Agrawal', 'Managing Partner', NOW())
ON CONFLICT (email) DO NOTHING;

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_members ENABLE ROW LEVEL SECURITY;

-- Public can submit consultation inquiries
DROP POLICY IF EXISTS "Public can submit consultations" ON public.consultations;
CREATE POLICY "Public can submit consultations" ON public.consultations
  FOR INSERT WITH CHECK (true);

-- Authenticated/Anon can read consultations (or restrict to service role / auth)
DROP POLICY IF EXISTS "Allow read/manage consultations" ON public.consultations;
CREATE POLICY "Allow read/manage consultations" ON public.consultations
  FOR ALL USING (true);

-- Public can subscribe to newsletter
DROP POLICY IF EXISTS "Public can subscribe" ON public.subscribers;
CREATE POLICY "Public can subscribe" ON public.subscribers
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow manage subscribers" ON public.subscribers;
CREATE POLICY "Allow manage subscribers" ON public.subscribers
  FOR ALL USING (true);

-- Public can read published insights
DROP POLICY IF EXISTS "Public can read published insights" ON public.insights;
CREATE POLICY "Public can read published insights" ON public.insights
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow manage insights" ON public.insights;
CREATE POLICY "Allow manage insights" ON public.insights
  FOR ALL USING (true);

-- Newsletters & Media & Settings & Staff
DROP POLICY IF EXISTS "Allow manage newsletters" ON public.newsletters;
CREATE POLICY "Allow manage newsletters" ON public.newsletters
  FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow manage media" ON public.media;
CREATE POLICY "Allow manage media" ON public.media
  FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow manage app_settings" ON public.app_settings;
CREATE POLICY "Allow manage app_settings" ON public.app_settings
  FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow manage staff_members" ON public.staff_members;
CREATE POLICY "Allow manage staff_members" ON public.staff_members
  FOR ALL USING (true);

-- Enable Realtime replication for dynamic dashboards
ALTER PUBLICATION supabase_realtime ADD TABLE public.consultations, public.subscribers, public.insights, public.newsletters, public.staff_members;

`;
  },
};
