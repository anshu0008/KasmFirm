import { supabaseClientManager } from './supabaseClient';

/**
 * Format helpers between Supabase (snake_case) and Client (camelCase)
 */
const mapInsightFromSupabase = (row) => ({
  id: row.id,
  title: row.title,
  slug: row.slug,
  summary: row.summary,
  content: row.content,
  category: row.category,
  author: row.author,
  status: row.status,
  publishAt: row.publish_at || row.publishAt,
  readTime: row.read_time || row.readTime,
  coverImage: row.cover_image || row.coverImage,
  tags: row.tags || [],
  featured: Boolean(row.featured),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapInsightToSupabase = (item) => ({
  id: item.id,
  title: item.title,
  slug: item.slug,
  summary: item.summary,
  content: item.content,
  category: item.category,
  author: item.author,
  status: item.status || 'Published',
  publish_at: item.publishAt || new Date().toISOString(),
  read_time: item.readTime || '5 min read',
  cover_image: item.coverImage,
  tags: item.tags || [],
  featured: Boolean(item.featured),
  updated_at: new Date().toISOString(),
});

const mapConsultationFromSupabase = (row) => ({
  id: row.id,
  fullName: row.full_name || row.fullName,
  email: row.email,
  phone: row.phone,
  company: row.company,
  serviceInterestedIn: row.service_interested_in || row.serviceInterestedIn,
  preferredDate: row.preferred_date || row.preferredDate,
  preferredTime: row.preferred_time || row.preferredTime,
  message: row.message,
  status: row.status || 'New',
  notes: row.notes,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapConsultationToSupabase = (item) => ({
  id: item.id,
  full_name: item.fullName,
  email: item.email,
  phone: item.phone,
  company: item.company,
  service_interested_in: item.serviceInterestedIn,
  preferred_date: item.preferredDate,
  preferred_time: item.preferredTime,
  message: item.message,
  status: item.status || 'New',
  notes: item.notes,
  updated_at: new Date().toISOString(),
});

const mapSubscriberFromSupabase = (row) => ({
  id: row.id,
  email: row.email,
  status: row.status,
  source: row.source,
  subscribedAt: row.subscribed_at || row.subscribedAt,
  unsubscribedAt: row.unsubscribed_at || row.unsubscribedAt,
});

const mapNewsletterFromSupabase = (row) => ({
  id: row.id,
  subject: row.subject,
  previewText: row.preview_text || row.previewText,
  contentHtml: row.content_html || row.contentHtml,
  contentText: row.content_text || row.contentText,
  status: row.status,
  scheduledAt: row.scheduled_at || row.scheduledAt,
  sentAt: row.sent_at || row.sentAt,
  recipientCount: row.recipient_count || row.recipientCount || 0,
  openRate: row.open_rate || row.openRate || 0,
  clickRate: row.click_rate || row.clickRate || 0,
  tags: row.tags || [],
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapNewsletterToSupabase = (item) => ({
  id: item.id,
  subject: item.subject,
  preview_text: item.previewText,
  content_html: item.contentHtml,
  content_text: item.contentText,
  status: item.status || 'Draft',
  scheduled_at: item.scheduledAt,
  sent_at: item.sentAt,
  recipient_count: item.recipientCount || 0,
  open_rate: item.openRate || 0,
  click_rate: item.clickRate || 0,
  tags: item.tags || [],
  updated_at: new Date().toISOString(),
});

export const supabaseService = {
  // ==========================================
  // INSIGHTS
  // ==========================================
  insights: {
    getAll: async (filterPublishedOnly = false) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      let query = client
        .from('insights')
        .select('*')
        .order('publish_at', { ascending: false });

      if (filterPublishedOnly) {
        query = query
          .eq('status', 'Published')
          .lte('publish_at', new Date().toISOString());
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data || []).map(mapInsightFromSupabase);
    },

    getBySlug: async (slug) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { data, error } = await client
        .from('insights')
        .select('*')
        .or(`slug.eq.${slug},id.eq.${slug}`)
        .maybeSingle();

      if (error) throw error;
      return data ? mapInsightFromSupabase(data) : null;
    },

    create: async (payload) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const id = payload.id || `ins_${Date.now()}`;
      const record = mapInsightToSupabase({
        ...payload,
        id,
      });

      const { data, error } = await client
        .from('insights')
        .insert([{ ...record, created_at: new Date().toISOString() }])
        .select()
        .single();

      if (error) throw error;
      return mapInsightFromSupabase(data);
    },

    update: async (id, updates) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const record = mapInsightToSupabase({ ...updates, id });
      const { data, error } = await client
        .from('insights')
        .update(record)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return mapInsightFromSupabase(data);
    },

    delete: async (id) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { error } = await client
        .from('insights')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    },
  },

  // ==========================================
  // CONSULTATIONS
  // ==========================================
  consultations: {
    getAll: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { data, error } = await client
        .from('consultations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []).map(mapConsultationFromSupabase);
    },

    submit: async (payload) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const id = payload.id || `con_${Date.now()}`;
      const record = mapConsultationToSupabase({
        ...payload,
        id,
      });

      const { data, error } = await client
        .from('consultations')
        .insert([{ ...record, created_at: new Date().toISOString() }])
        .select()
        .single();

      if (error) throw error;
      return mapConsultationFromSupabase(data);
    },

    updateStatus: async (id, status, notes) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const updateData = {
        status,
        updated_at: new Date().toISOString(),
      };
      if (notes !== undefined) {
        updateData.notes = notes;
      }

      const { data, error } = await client
        .from('consultations')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return mapConsultationFromSupabase(data);
    },

    delete: async (id) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { error } = await client
        .from('consultations')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    },
  },

  // ==========================================
  // SUBSCRIBERS
  // ==========================================
  subscribers: {
    getAll: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { data, error } = await client
        .from('subscribers')
        .select('*')
        .order('subscribed_at', { ascending: false });

      if (error) throw error;
      return (data || []).map(mapSubscriberFromSupabase);
    },

    subscribe: async (email, source = 'Website Form') => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const cleanEmail = email.trim().toLowerCase();

      // Check if subscriber exists
      const { data: existing } = await client
        .from('subscribers')
        .select('*')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (existing) {
        if (existing.status === 'Active') {
          return {
            success: true,
            message: 'You are already actively subscribed to KASM & Co. Financial Intelligence.',
            subscriber: mapSubscriberFromSupabase(existing),
          };
        } else {
          // Reactivate
          const { data: updated, error } = await client
            .from('subscribers')
            .update({
              status: 'Active',
              subscribed_at: new Date().toISOString(),
              unsubscribed_at: null,
            })
            .eq('id', existing.id)
            .select()
            .single();

          if (error) throw error;
          return {
            success: true,
            message: 'Welcome back! Your subscription has been reactivated.',
            subscriber: mapSubscriberFromSupabase(updated),
          };
        }
      }

      const id = `sub_${Date.now()}`;
      const { data: created, error } = await client
        .from('subscribers')
        .insert([
          {
            id,
            email: cleanEmail,
            status: 'Active',
            source,
            subscribed_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) throw error;
      return {
        success: true,
        message: 'Successfully subscribed to KASM & Co. Weekly Financial Briefings.',
        subscriber: mapSubscriberFromSupabase(created),
      };
    },

    toggleStatus: async (id) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { data: current } = await client
        .from('subscribers')
        .select('status')
        .eq('id', id)
        .single();

      const newStatus = current.status === 'Active' ? 'Unsubscribed' : 'Active';
      const { data: updated, error } = await client
        .from('subscribers')
        .update({
          status: newStatus,
          unsubscribed_at: newStatus === 'Unsubscribed' ? new Date().toISOString() : null,
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return mapSubscriberFromSupabase(updated);
    },

    delete: async (id) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { error } = await client
        .from('subscribers')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    },
  },

  // ==========================================
  // NEWSLETTERS
  // ==========================================
  newsletters: {
    getAll: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { data, error } = await client
        .from('newsletters')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []).map(mapNewsletterFromSupabase);
    },

    getById: async (id) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { data, error } = await client
        .from('newsletters')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      return data ? mapNewsletterFromSupabase(data) : null;
    },

    create: async (payload) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const id = payload.id || `nl_${Date.now()}`;
      const record = mapNewsletterToSupabase({
        ...payload,
        id,
      });

      const { data, error } = await client
        .from('newsletters')
        .insert([{ ...record, created_at: new Date().toISOString() }])
        .select()
        .single();

      if (error) throw error;
      return mapNewsletterFromSupabase(data);
    },

    update: async (id, updates) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const record = mapNewsletterToSupabase({ ...updates, id });
      const { data, error } = await client
        .from('newsletters')
        .update(record)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return mapNewsletterFromSupabase(data);
    },

    delete: async (id) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { error } = await client
        .from('newsletters')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    },
  },

  // ==========================================
  // MEDIA
  // ==========================================
  media: {
    getAll: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { data, error } = await client
        .from('media')
        .select('*')
        .order('uploaded_at', { ascending: false });

      if (error) throw error;
      return (data || []).map((m) => ({
        id: m.id,
        title: m.title,
        url: m.url,
        size: m.size,
        category: m.category,
        uploadedAt: m.uploaded_at,
      }));
    },

    create: async (item) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { data, error } = await client
        .from('media')
        .insert([
          {
            id: item.id || `med_${Date.now()}`,
            title: item.title,
            url: item.url,
            size: item.size || '1.2 MB',
            category: item.category || 'General',
            file_path: item.filePath,
            uploaded_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) throw error;
      return {
        id: data.id,
        title: data.title,
        url: data.url,
        size: data.size,
        category: data.category,
        uploadedAt: data.uploaded_at,
      };
    },

    delete: async (id) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { error } = await client
        .from('media')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    },

    uploadFile: async (file, bucket = 'insight-images') => {
      const client = supabaseClientManager.getClient();
      if (!client) throw new Error('Supabase client is not initialized');

      const fileExt = file.name ? file.name.split('.').pop() : 'png';
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      const { data, error } = await client.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) {
        throw error;
      }

      const { data: urlData } = client.storage
        .from(bucket)
        .getPublicUrl(filePath);

      return {
        url: urlData?.publicUrl || '',
        filePath,
        fileName,
      };
    },
  },

  // ==========================================
  // AUTHENTICATION & AUTHORIZATION (SUPABASE AUTH + GOOGLE OAUTH)
  // ==========================================
  auth: {
    signInWithGoogle: async (redirectTo) => {
      const client = supabaseClientManager.getClient();
      if (!client) {
        throw new Error('Supabase client is not initialized');
      }

      const redirectUrl = redirectTo || (typeof window !== 'undefined' ? `${window.location.origin}/admin` : '');

      const { data, error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) throw error;
      return data;
    },

    signInWithPassword: async (email, password) => {
      const client = supabaseClientManager.getClient();
      if (!client) throw new Error('Supabase client is not initialized');

      const { data, error } = await client.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      return data;
    },

    signInWithOtp: async (email, redirectTo) => {
      const client = supabaseClientManager.getClient();
      if (!client) throw new Error('Supabase client is not initialized');

      const redirectUrl = redirectTo || (typeof window !== 'undefined' ? `${window.location.origin}/admin` : '');

      const { data, error } = await client.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: redirectUrl,
        },
      });

      if (error) throw error;
      return data;
    },

    signOut: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) return;
      const { error } = await client.auth.signOut();
      if (error) console.warn('Supabase signout warning:', error);
    },

    getSession: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      return data.session;
    },

    getUser: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;
      const { data, error } = await client.auth.getUser();
      if (error) throw error;
      return data.user;
    },

    onAuthStateChange: (callback) => {
      const client = supabaseClientManager.getClient();
      if (!client) return { unsubscribe: () => {} };

      const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
        callback(event, session);
      });

      return subscription;
    },
  },

  // ==========================================
  // STAFF & ROLE AUTHORIZATION (STAFF PROFILES)
  // ==========================================
  staff: {
    getAll: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { data, error } = await client
        .from('staff_members')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) {
        // Table may not exist yet in early setup
        return null;
      }
      return (data || []).map(s => ({
        id: s.id,
        email: s.email,
        name: s.name,
        role: s.role,
        avatarUrl: s.avatar_url,
        status: s.status || 'Active',
        createdAt: s.created_at,
      }));
    },

    create: async (member) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const id = member.id || `staff_${Date.now()}`;
      const { data, error } = await client
        .from('staff_members')
        .insert([{
          id,
          email: member.email.trim().toLowerCase(),
          name: member.name,
          role: member.role || 'Associate CA',
          avatar_url: member.avatarUrl || member.profileImage,
          status: 'Active',
          created_at: new Date().toISOString(),
        }])
        .select()
        .single();

      if (error) throw error;
      return {
        id: data.id,
        email: data.email,
        name: data.name,
        role: data.role,
        avatarUrl: data.avatar_url,
        status: data.status,
        createdAt: data.created_at,
      };
    },

    delete: async (id) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const { error } = await client
        .from('staff_members')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    },
  },
};

