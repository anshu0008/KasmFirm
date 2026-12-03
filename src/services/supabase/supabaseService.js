import { supabaseClientManager } from './supabaseClient';
import { normalizeInsight, normalizeNewsletter } from '../../types';
import { getCaptchaToken } from '../security/recaptcha';
import { readFunctionError } from './functionErrors';

// Supabase returns at most 1000 rows per request and does not say when it cut a list short.
// Lists that can grow past that are read in blocks of 1000 until a block comes back short.
const READ_BLOCK = 1000;

async function fetchAllRows(buildQuery) {
  const rows = [];
  for (let from = 0; ; from += READ_BLOCK) {
    const { data, error } = await buildQuery().range(from, from + READ_BLOCK - 1);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < READ_BLOCK) break;
  }
  return rows;
}

/**
 * Format helpers between Supabase (snake_case) and Client (camelCase)
 */
export const mapInsightFromSupabase = (row) => normalizeInsight({
  id: row.id,
  title: row.title,
  slug: row.slug,
  summary: row.summary,
  content: row.content,
  category: row.category,
  author: row.author,
  status: row.status,
  publishAt: row.publish_at || row.publishAt,
  readTimeMinutes: row.read_time_minutes || row.readTimeMinutes,
  featuredImage: row.featured_image || row.featuredImage,
  tags: row.tags || [],
  featured: Boolean(row.featured),
  firmTake: row.firm_take,
  newsSource: row.news_source || '',
  sourceUrl: row.source_url || '',
  newsDate: row.news_date || '',
  keyImplications: row.key_implications || [],
  isDailyTake: Boolean(row.is_daily_take),
  seoTitle: row.seo_title,
  seoDescription: row.seo_description,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const mapInsightToSupabase = (source) => {
  const item = normalizeInsight(source);
  return {
  id: item.id,
  title: item.title,
  slug: item.slug,
  summary: item.summary,
  content: item.content,
  category: item.category,
  author: item.author,
  status: item.status || 'Published',
  publish_at: item.publishAt || new Date().toISOString(),
  read_time_minutes: item.readTimeMinutes,
  featured_image: item.featuredImage || null,
  tags: item.tags || [],
  featured: Boolean(item.featured),
  firm_take: item.firmTake || null,
  news_source: item.newsSource || null,
  source_url: item.sourceUrl || null,
  news_date: item.newsDate || null,
  key_implications: item.keyImplications || [],
  is_daily_take: Boolean(item.isDailyTake),
  seo_title: item.seoTitle || null,
  seo_description: item.seoDescription || null,
  updated_at: new Date().toISOString(),
  };
};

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
  status: row.status || 'Open',
  kind: row.kind || 'general',
  requestedLeaderId: row.requested_leader_id || null,
  assigneeStaffId: row.assignee_staff_id || null,
  rejectionNote: row.rejection_note || '',
  rejectedByStaffId: row.rejected_by_staff_id || null,
  confirmedDate: row.confirmed_date || null,
  confirmedTime: row.confirmed_time || null,
  meetUrl: row.meet_url || '',
  calendarEventId: row.calendar_event_id || '',
  reviewNotes: row.review_notes || '',
  followUpNotes: row.follow_up_notes || '',
  completedAt: row.completed_at || null,
  documentPath: row.document_path || '',
  documentName: row.document_name || '',
  documentSize: Number(row.document_size) || 0,
  documentType: row.document_type || '',
  notes: row.notes,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapSubscriberFromSupabase = (row) => ({
  id: row.id,
  email: row.email,
  status: row.status,
  source: row.source,
  subscribedAt: row.subscribed_at || row.subscribedAt,
  unsubscribedAt: row.unsubscribed_at || row.unsubscribedAt,
});

export const mapNewsletterFromSupabase = (row) => normalizeNewsletter({
  id: row.id,
  title: row.title,
  subject: row.subject,
  previewText: row.preview_text || row.previewText,
  contentHtml: row.content_html || row.contentHtml,
  contentText: row.content_text || row.contentText,
  status: row.status,
  scheduledAt: row.scheduled_at || row.scheduledAt,
  sentAt: row.sent_at || row.sentAt,
  recipientCount: row.recipient_count || row.recipientCount || 0,
  providerBatchId: row.provider_batch_id,
  errorMessage: row.error_message,
  cadence: row.cadence || '',
  sendWeekday: row.send_weekday ?? null,
  sendDay: row.send_day ?? null,
  sendTime: row.send_time || '',
  attachmentPath: row.attachment_path || '',
  attachmentName: row.attachment_name || '',
  attachmentSize: row.attachment_size || 0,
  attachmentType: row.attachment_type || '',
  audience: row.audience,
  tags: row.tags || [],
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const mapNewsletterToSupabase = (source) => {
  const item = normalizeNewsletter(source);
  return {
  id: item.id,
  title: item.title,
  subject: item.subject,
  preview_text: item.previewText,
  content_html: item.contentHtml || null,
  content_text: item.contentText,
  audience: item.audience,
  status: item.status || 'Draft',
  scheduled_at: item.scheduledAt,
  sent_at: item.sentAt,
  // Only written when the caller supplies them, so saving an edit never resets the last send.
  ...(source.recipientCount !== undefined ? { recipient_count: item.recipientCount || 0 } : {}),
  provider_batch_id: item.providerBatchId || null,
  error_message: item.errorMessage || null,
  cadence: item.cadence || null,
  send_weekday: item.sendWeekday,
  send_day: item.sendDay,
  send_time: item.sendTime || null,
  tags: item.tags || [],
  updated_at: new Date().toISOString(),
  };
};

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
        .eq('slug', slug)
        .maybeSingle();

      if (error) throw error;
      if (data) return mapInsightFromSupabase(data);
      const { data: byId, error: idError } = await client
        .from('insights')
        .select('*')
        .eq('id', slug)
        .maybeSingle();
      if (idError) throw idError;
      return byId ? mapInsightFromSupabase(byId) : null;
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

      const rows = await fetchAllRows(() => client
        .from('consultations')
        .select('*')
        .order('created_at', { ascending: false })
        .order('id', { ascending: true }));
      return rows.map(mapConsultationFromSupabase);
    },

    submit: async (payload) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      // A server function checks the spam score and the rate limit, saves the ticket, and sends the
      // firm, client and partner mail. The browser no longer inserts into the table directly.
      const captchaToken = await getCaptchaToken('consultation_submit');
      const { data, error } = await client.functions.invoke('submit-consultation', {
        body: {
          fullName: payload.fullName,
          email: payload.email,
          phone: payload.phone,
          company: payload.company || '',
          serviceInterestedIn: payload.serviceInterestedIn,
          preferredDate: payload.preferredDate || '',
          preferredTime: payload.preferredTime || '',
          message: payload.message || '',
          requestedLeaderId: payload.requestedLeaderId || '',
          captchaToken,
        },
      });
      if (error) throw new Error(await readFunctionError(error, 'We could not submit your request. Please try again or call our office.'));
      if (data?.error) throw new Error(data.error);
      return {
        id: data.ticketId,
        status: data.status,
        kind: data.kind,
        notice: {
          firmSent: Boolean(data.firmSent),
          clientSent: Boolean(data.clientSent),
          partnerSent: Boolean(data.partnerSent),
          message: data.message || '',
        },
      };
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

    updateTicket: async (id, patch) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      const updateData = {
        updated_at: new Date().toISOString(),
      };
      if (patch.status !== undefined) updateData.status = patch.status;
      if (patch.assigneeStaffId !== undefined) updateData.assignee_staff_id = patch.assigneeStaffId || null;
      if (patch.rejectionNote !== undefined) updateData.rejection_note = patch.rejectionNote || null;
      if (patch.rejectedByStaffId !== undefined) updateData.rejected_by_staff_id = patch.rejectedByStaffId || null;
      if (patch.confirmedDate !== undefined) updateData.confirmed_date = patch.confirmedDate || null;
      if (patch.confirmedTime !== undefined) updateData.confirmed_time = patch.confirmedTime || null;
      if (patch.meetUrl !== undefined) updateData.meet_url = patch.meetUrl || null;
      if (patch.calendarEventId !== undefined) updateData.calendar_event_id = patch.calendarEventId || null;
      if (patch.reviewNotes !== undefined) updateData.review_notes = patch.reviewNotes || null;
      if (patch.followUpNotes !== undefined) updateData.follow_up_notes = patch.followUpNotes || null;
      if (patch.completedAt !== undefined) updateData.completed_at = patch.completedAt || null;
      if (patch.documentPath !== undefined) updateData.document_path = patch.documentPath || null;
      if (patch.documentName !== undefined) updateData.document_name = patch.documentName || null;
      if (patch.documentSize !== undefined) updateData.document_size = patch.documentSize || null;
      if (patch.documentType !== undefined) updateData.document_type = patch.documentType || null;

      const { data, error } = await client
        .from('consultations')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return mapConsultationFromSupabase(data);
    },

    uploadDocument: async (ticketId, file, storageName) => {
      const client = supabaseClientManager.getClient();
      if (!client) throw new Error('Private documents need a Supabase connection.');

      const path = `${ticketId}/${storageName}`;
      const { error } = await client.storage
        .from('consultation-documents')
        .upload(path, file, { cacheControl: '0', upsert: false, contentType: file.type });
      if (error) throw error;
      return {
        documentPath: path,
        documentName: file.name,
        documentSize: file.size,
        documentType: file.type,
      };
    },

    removeDocument: async (path) => {
      const client = supabaseClientManager.getClient();
      if (!client || !path) return;
      await client.storage.from('consultation-documents').remove([path]);
    },

    getDocumentUrl: async (path) => {
      const client = supabaseClientManager.getClient();
      if (!client) throw new Error('Private documents need a Supabase connection.');
      const { data, error } = await client.storage
        .from('consultation-documents')
        .createSignedUrl(path, 60);
      if (error) throw error;
      return data?.signedUrl || '';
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

      const rows = await fetchAllRows(() => client
        .from('subscribers')
        .select('*')
        .order('subscribed_at', { ascending: false })
        .order('id', { ascending: true }));
      return rows.map(mapSubscriberFromSupabase);
    },

    subscribe: async (email, source = 'Website Form') => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;

      // The signup goes through a server function that checks the spam score and the rate limit
      // before it writes the row. The browser no longer inserts into the table directly.
      const captchaToken = await getCaptchaToken('newsletter_subscribe');
      const { data, error } = await client.functions.invoke('subscribe-newsletter', {
        body: { email: email.trim().toLowerCase(), source, captchaToken },
      });
      if (error) throw new Error(await readFunctionError(error, 'We could not complete the signup. Please try again.'));
      if (data?.error) throw new Error(data.error);
      return {
        success: true,
        message: data.message,
        subscriber: { id: null, email: data.email, status: 'Active', source },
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

    uploadFile: async (id, file, storageName) => {
      const client = supabaseClientManager.getClient();
      if (!client) throw new Error('Letter files need a Supabase connection.');
      const path = `${id}/${storageName}`;
      const { error } = await client.storage
        .from('newsletter-files')
        .upload(path, file, { cacheControl: '0', upsert: false, contentType: file.type });
      if (error) throw error;
      return path;
    },

    setAttachment: async (id, attachment) => {
      const client = supabaseClientManager.getClient();
      if (!client) throw new Error('Letter files need a Supabase connection.');
      const { data, error } = await client
        .from('newsletters')
        .update({
          attachment_path: attachment?.path || null,
          attachment_name: attachment?.name || null,
          attachment_size: attachment?.size || null,
          attachment_type: attachment?.type || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return mapNewsletterFromSupabase(data);
    },

    removeFile: async (path) => {
      const client = supabaseClientManager.getClient();
      if (!client || !path) return;
      await client.storage.from('newsletter-files').remove([path]);
    },

    getFileUrl: async (path) => {
      const client = supabaseClientManager.getClient();
      if (!client) throw new Error('Letter files need a Supabase connection.');
      const { data, error } = await client.storage.from('newsletter-files').createSignedUrl(path, 60);
      if (error) throw error;
      return data?.signedUrl || '';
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

      const { error } = await client.storage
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

      if (error) throw error;
      return (data || []).map(s => ({
        id: s.id,
        email: s.email,
        name: s.name,
        role: s.role,
        avatarUrl: s.avatar_url,
        status: s.status || 'Active',
        permissions: s.permissions || [],
        createdAt: s.created_at,
      }));
    },

    listAssignees: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;
      const { data, error } = await client.rpc('active_staff_assignees');
      if (error) throw error;
      return (data || [])
        .filter((row) => row.role !== 'System Support')
        .map((row) => ({
          id: row.id,
          name: row.name,
          role: row.role,
          avatarUrl: row.avatar_url || '',
        }));
    },

    getCurrentProfile: async (authUserId) => {
      const client = supabaseClientManager.getClient();
      if (!client || !authUserId) return null;
      const { data, error } = await client
        .from('staff_members')
        .select('*')
        .eq('auth_user_id', authUserId)
        .eq('status', 'Active')
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return {
        id: data.id,
        authUserId: data.auth_user_id,
        email: data.email,
        name: data.name,
        role: data.role,
        permissions: data.permissions || [],
        avatarUrl: data.avatar_url,
        status: data.status,
        createdAt: data.created_at,
      };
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
          auth_user_id: member.authUserId || null,
          permissions: member.permissions || [],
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
        authUserId: data.auth_user_id,
        permissions: data.permissions || [],
        avatarUrl: data.avatar_url,
        status: data.status,
        createdAt: data.created_at,
      };
    },

    linkMyProfile: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;
      const { data, error } = await client.rpc('link_my_staff_profile');
      if (error) throw error;
      if (!data) return null;
      return {
        id: data.id,
        authUserId: data.auth_user_id,
        email: data.email,
        name: data.name,
        role: data.role,
        permissions: data.permissions || [],
        avatarUrl: data.avatar_url,
        status: data.status,
        createdAt: data.created_at,
      };
    },

    updateRole: async (id, role) => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;
      const { data, error } = await client
        .from('staff_members')
        .update({ role, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return {
        id: data.id,
        email: data.email,
        name: data.name,
        role: data.role,
        status: data.status,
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

  notices: {
    send: async (kind, ticketId, note) => {
      const client = supabaseClientManager.getClient();
      if (!client) return { sent: false, message: 'Email delivery is not configured.' };
      const { data, error } = await client.functions.invoke('staff-notice', {
        body: { kind, ticketId, note: note || '' },
      });
      if (error) return { sent: false, message: await readFunctionError(error, 'The notice could not be sent.') };
      if (data?.error) return { sent: false, message: data.error };
      return { sent: Boolean(data?.sent), message: data?.message || '' };
    },
  },

  settings: {
    getNotificationEmail: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) return '';
      const { data, error } = await client
        .from('app_settings')
        .select('value')
        .eq('key', 'notification_email')
        .maybeSingle();
      if (error) throw error;
      return data?.value?.email || '';
    },

    getPublicNotificationEmail: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) return '';
      const { data, error } = await client.rpc('firm_notification_email');
      if (error) throw error;
      return data || '';
    },

    setNotificationEmail: async (email) => {
      const client = supabaseClientManager.getClient();
      if (!client) throw new Error('Supabase client is not initialized');
      const { error } = await client.from('app_settings').upsert({
        key: 'notification_email',
        value: { email },
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
      return email;
    },
  },

  dailyReport: {
    get: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) return null;
      const { data, error } = await client
        .from('app_settings')
        .select('key, value')
        .in('key', ['daily_report', 'daily_report_state']);
      if (error) throw error;
      const byKey = Object.fromEntries((data || []).map((row) => [row.key, row.value]));
      return {
        enabled: byKey.daily_report?.enabled !== false,
        time: byKey.daily_report?.time || '18:00',
        state: byKey.daily_report_state || null,
      };
    },

    save: async ({ enabled, time }) => {
      const client = supabaseClientManager.getClient();
      if (!client) throw new Error('Supabase client is not initialized');
      const { error } = await client.from('app_settings').upsert({
        key: 'daily_report',
        value: { enabled: Boolean(enabled), time },
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
      return { enabled: Boolean(enabled), time };
    },

    sendTest: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) throw new Error('Supabase client is not initialized');
      const { data, error } = await client.functions.invoke('daily-report', { body: {} });
      if (error) throw new Error(error.message || 'The test report could not be sent.');
      if (data?.error) throw new Error(data.error);
      return data;
    },
  },

  calendar: {
    getStatus: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) return { connected: false };
      const { data, error } = await client.rpc('my_calendar_status');
      if (error) throw error;
      return data || { connected: false };
    },

    disconnect: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) throw new Error('Supabase client is not initialized');
      const { data, error } = await client.rpc('disconnect_my_calendar');
      if (error) throw error;
      return data || { connected: false };
    },

    startConnect: async () => {
      const client = supabaseClientManager.getClient();
      if (!client) throw new Error('Supabase client is not initialized');
      const { data, error } = await client.functions.invoke('calendar-oauth-start', { body: {} });
      if (error) throw new Error(error.message || 'Calendar connection could not be started.');
      if (data?.error) throw new Error(data.error);
      return data;
    },

    createMeet: async (ticketId) => {
      const client = supabaseClientManager.getClient();
      if (!client) throw new Error('Supabase client is not initialized');
      const { data, error } = await client.functions.invoke('calendar-meet', { body: { ticketId } });
      if (error) throw new Error(error.message || 'The Meet invite could not be created.');
      if (data?.error && !data?.reason) throw new Error(data.error);
      return data || { reason: 'google_failed' };
    },
  },
};

