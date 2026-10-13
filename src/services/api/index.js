import {
  initialInsights,
  initialNewsletters,
  initialSubscribers,
  initialConsultations,
  initialMedia,
  initialStaff,
} from '../../data/mockData';
import { supabaseService } from '../supabase/supabaseService';
import { supabaseClientManager } from '../supabase/supabaseClient';
import { resendService } from '../resend/resendService';
import { emailService } from '../email/emailService';
import {
  isValidConsultationTransition,
  normalizeInsight,
  normalizeNewsletter,
} from '../../types';

const STORAGE_KEYS = {
  INSIGHTS: 'kasm_insights_v2',
  NEWSLETTERS: 'kasm_newsletters_v2',
  SUBSCRIBERS: 'kasm_subscribers_v2',
  CONSULTATIONS: 'kasm_consultations_v2',
  MEDIA: 'kasm_media_v2',
  USER: 'kasm_auth_user_v2',
};

const DEMO_MODE =
  import.meta.env?.DEV && import.meta.env?.VITE_ENABLE_DEMO_MODE === 'true';

function requireDemoMode(operation) {
  if (!DEMO_MODE) {
    throw new Error(`${operation} requires a configured Supabase production backend.`);
  }
}

// Safe LocalStorage helpers
function getStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Failed to parse stored item ${key}:`, err);
    return fallback;
  }
}

function setStored(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn(`Failed to set stored item ${key}:`, err);
  }
}

export const api = {
  // ==========================================
  // INSIGHTS API (Supabase + Local Fallback)
  // ==========================================
  insights: {
    getAll: async (filterPublishedOnly = false) => {
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.insights.getAll(filterPublishedOnly);
          if (remote) {
            // update local cache
            if (!filterPublishedOnly) setStored(STORAGE_KEYS.INSIGHTS, remote);
            return remote;
          }
        } catch (err) {
          console.warn('[API Insights] Supabase query fallback to local:', err.message);
        }
      }

      const list = getStored(STORAGE_KEYS.INSIGHTS, initialInsights);
      if (filterPublishedOnly) {
        const now = new Date().toISOString();
        return list.filter(item => item.status === 'Published' && (!item.publishAt || item.publishAt <= now));
      }
      return list;
    },

    getBySlug: async (slug) => {
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.insights.getBySlug(slug);
          if (remote) return remote;
        } catch (err) {
          console.warn('[API Insights] Supabase getBySlug fallback:', err.message);
        }
      }

      const list = await api.insights.getAll();
      return list.find(item => item.slug === slug || item.id === slug);
    },

    create: async (payload) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Creating insights');
      const newId = payload.id || `ins_${Date.now()}`;
      const itemToSave = normalizeInsight({
        ...payload,
        id: newId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.insights.create(itemToSave);
          if (remote) {
            const list = getStored(STORAGE_KEYS.INSIGHTS, initialInsights);
            setStored(STORAGE_KEYS.INSIGHTS, [remote, ...list]);
            return remote;
          }
        } catch (err) {
          console.warn('[API Insights] Supabase create fallback:', err.message);
        }
      }

      const list = getStored(STORAGE_KEYS.INSIGHTS, initialInsights);
      const updatedList = [itemToSave, ...list];
      setStored(STORAGE_KEYS.INSIGHTS, updatedList);
      return itemToSave;
    },

    update: async (id, updates) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Updating insights');
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.insights.update(id, updates);
          if (remote) {
            const list = getStored(STORAGE_KEYS.INSIGHTS, initialInsights);
            const idx = list.findIndex(item => item.id === id);
            if (idx !== -1) {
              list[idx] = remote;
              setStored(STORAGE_KEYS.INSIGHTS, list);
            }
            return remote;
          }
        } catch (err) {
          console.warn('[API Insights] Supabase update fallback:', err.message);
        }
      }

      const list = getStored(STORAGE_KEYS.INSIGHTS, initialInsights);
      const index = list.findIndex(item => item.id === id);
      if (index === -1) throw new Error('Insight not found');

      const updatedItem = {
        ...list[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      list[index] = updatedItem;
      setStored(STORAGE_KEYS.INSIGHTS, list);
      return updatedItem;
    },

    delete: async (id) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Deleting insights');
      if (supabaseClientManager.isConfigured()) {
        try {
          await supabaseService.insights.delete(id);
        } catch (err) {
          console.warn('[API Insights] Supabase delete error:', err.message);
        }
      }

      const list = getStored(STORAGE_KEYS.INSIGHTS, initialInsights);
      const filtered = list.filter(item => item.id !== id);
      setStored(STORAGE_KEYS.INSIGHTS, filtered);
      return true;
    },
  },

  // ==========================================
  // NEWSLETTERS API (Supabase + Resend Broadcast)
  // ==========================================
  newsletters: {
    getAll: async () => {
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.newsletters.getAll();
          if (remote) {
            setStored(STORAGE_KEYS.NEWSLETTERS, remote);
            return remote;
          }
        } catch (err) {
          console.warn('[API Newsletters] Supabase query fallback:', err.message);
        }
      }
      requireDemoMode('Reading newsletters');
      return getStored(STORAGE_KEYS.NEWSLETTERS, initialNewsletters);
    },

    getById: async (id) => {
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.newsletters.getById(id);
          if (remote) return remote;
        } catch (err) {}
      }
      const list = await api.newsletters.getAll();
      return list.find(item => item.id === id);
    },

    create: async (payload) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Creating newsletters');
      const newId = payload.id || `nl_${Date.now()}`;
      const itemToSave = normalizeNewsletter({
        ...payload,
        id: newId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.newsletters.create(itemToSave);
          if (remote) {
            const list = getStored(STORAGE_KEYS.NEWSLETTERS, initialNewsletters);
            setStored(STORAGE_KEYS.NEWSLETTERS, [remote, ...list]);
            return remote;
          }
        } catch (err) {
          console.warn('[API Newsletters] Supabase create fallback:', err.message);
        }
      }

      const list = getStored(STORAGE_KEYS.NEWSLETTERS, initialNewsletters);
      const updatedList = [itemToSave, ...list];
      setStored(STORAGE_KEYS.NEWSLETTERS, updatedList);
      return itemToSave;
    },

    update: async (id, updates) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Updating newsletters');
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.newsletters.update(id, updates);
          if (remote) {
            const list = getStored(STORAGE_KEYS.NEWSLETTERS, initialNewsletters);
            const idx = list.findIndex(item => item.id === id);
            if (idx !== -1) {
              list[idx] = remote;
              setStored(STORAGE_KEYS.NEWSLETTERS, list);
            }
            return remote;
          }
        } catch (err) {
          console.warn('[API Newsletters] Supabase update fallback:', err.message);
        }
      }

      const list = getStored(STORAGE_KEYS.NEWSLETTERS, initialNewsletters);
      const index = list.findIndex(item => item.id === id);
      if (index === -1) throw new Error('Newsletter not found');

      const updatedItem = {
        ...list[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      list[index] = updatedItem;
      setStored(STORAGE_KEYS.NEWSLETTERS, list);
      return updatedItem;
    },

    sendNow: async (id) => {
      const newsletter = await api.newsletters.getById(id);
      if (!newsletter) throw new Error('Newsletter not found');

      if (!supabaseClientManager.isConfigured()) {
        throw new Error('Newsletter broadcasts require Supabase and an authenticated staff session.');
      }
      const broadcastResult = await resendService.broadcastNewsletter(newsletter);
      const updated = await supabaseService.newsletters.getById(id);

      return {
        newsletter: updated,
        broadcastResult,
      };
    },

    delete: async (id) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Deleting newsletters');
      if (supabaseClientManager.isConfigured()) {
        try {
          await supabaseService.newsletters.delete(id);
        } catch (err) {}
      }
      const list = getStored(STORAGE_KEYS.NEWSLETTERS, initialNewsletters);
      const filtered = list.filter(item => item.id !== id);
      setStored(STORAGE_KEYS.NEWSLETTERS, filtered);
      return true;
    },
  },

  // ==========================================
  // SUBSCRIBERS API (Supabase + Local Fallback)
  // ==========================================
  subscribers: {
    getAll: async () => {
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.subscribers.getAll();
          if (remote) {
            if (DEMO_MODE) setStored(STORAGE_KEYS.SUBSCRIBERS, remote);
            return remote;
          }
        } catch (err) {
          console.warn('[API Subscribers] Supabase query fallback:', err.message);
          if (!DEMO_MODE) throw err;
        }
      }
      requireDemoMode('Reading subscribers');
      return getStored(STORAGE_KEYS.SUBSCRIBERS, initialSubscribers);
    },

    subscribe: async (email, source = 'Website Form') => {
      if (supabaseClientManager.isConfigured()) {
        try {
          const remoteRes = await supabaseService.subscribers.subscribe(email, source);
          if (remoteRes) {
            const list = getStored(STORAGE_KEYS.SUBSCRIBERS, initialSubscribers);
            const idx = list.findIndex(s => s.email.toLowerCase() === email.toLowerCase());
            if (idx !== -1) {
              list[idx] = remoteRes.subscriber;
            } else {
              list.unshift(remoteRes.subscriber);
            }
            if (DEMO_MODE) setStored(STORAGE_KEYS.SUBSCRIBERS, list);
            return remoteRes;
          }
        } catch (err) {
          console.warn('[API Subscribers] Supabase subscribe fallback:', err.message);
          if (!DEMO_MODE) throw err;
        }
      }
      requireDemoMode('Subscribing');

      const list = getStored(STORAGE_KEYS.SUBSCRIBERS, initialSubscribers);
      const cleanEmail = email.trim().toLowerCase();
      const existing = list.find(s => s.email.toLowerCase() === cleanEmail);

      if (existing) {
        if (existing.status === 'Active') {
          return {
            success: true,
            message: 'You are already actively subscribed to KASM & Co. Financial Intelligence.',
            subscriber: existing,
          };
        } else {
          existing.status = 'Active';
          existing.subscribedAt = new Date().toISOString();
          existing.unsubscribedAt = null;
          setStored(STORAGE_KEYS.SUBSCRIBERS, list);
          return {
            success: true,
            message: 'Welcome back! Your subscription has been reactivated.',
            subscriber: existing,
          };
        }
      }

      const newSubscriber = {
        id: `sub_${Date.now()}`,
        email: cleanEmail,
        status: 'Active',
        subscribedAt: new Date().toISOString(),
        source,
      };

      const updated = [newSubscriber, ...list];
      setStored(STORAGE_KEYS.SUBSCRIBERS, updated);
      return {
        success: true,
        message: 'Successfully subscribed to KASM & Co. Weekly Financial Briefings.',
        subscriber: newSubscriber,
      };
    },

    unsubscribe: async (token) => {
      if (!token || !supabaseClientManager.isConfigured()) {
        throw new Error('This unsubscribe link is invalid or unavailable.');
      }
      const client = supabaseClientManager.getClient();
      const { data, error } = await client.functions.invoke('unsubscribe', { body: { token } });
      if (error || data?.error) {
        throw new Error(data?.error || error?.message || 'Unable to update newsletter preferences.');
      }
      return data;
    },

    toggleStatus: async (id) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Updating subscribers');
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.subscribers.toggleStatus(id);
          if (remote) {
            const list = getStored(STORAGE_KEYS.SUBSCRIBERS, initialSubscribers);
            const idx = list.findIndex(s => s.id === id);
            if (idx !== -1) {
              list[idx] = remote;
              if (DEMO_MODE) setStored(STORAGE_KEYS.SUBSCRIBERS, list);
            }
            return remote;
          }
        } catch (err) {
          if (!DEMO_MODE) throw err;
        }
      }

      const list = getStored(STORAGE_KEYS.SUBSCRIBERS, initialSubscribers);
      const target = list.find(s => s.id === id);
      if (!target) throw new Error('Subscriber not found');

      target.status = target.status === 'Active' ? 'Unsubscribed' : 'Active';
      if (target.status === 'Unsubscribed') {
        target.unsubscribedAt = new Date().toISOString();
      } else {
        target.unsubscribedAt = null;
      }
      setStored(STORAGE_KEYS.SUBSCRIBERS, list);
      return target;
    },

    delete: async (id) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Deleting subscribers');
      if (supabaseClientManager.isConfigured()) {
        try {
          await supabaseService.subscribers.delete(id);
        } catch (err) {
          if (!DEMO_MODE) throw err;
        }
      }
      const list = getStored(STORAGE_KEYS.SUBSCRIBERS, initialSubscribers);
      const filtered = list.filter(s => s.id !== id);
      setStored(STORAGE_KEYS.SUBSCRIBERS, filtered);
      return true;
    },
  },

  // ==========================================
  // CONSULTATIONS API (Supabase + Local Fallback)
  // ==========================================
  consultations: {
    getAll: async () => {
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.consultations.getAll();
          if (remote) {
            if (DEMO_MODE) setStored(STORAGE_KEYS.CONSULTATIONS, remote);
            return remote;
          }
        } catch (err) {
          console.warn('[API Consultations] Supabase query fallback:', err.message);
          if (!DEMO_MODE) throw err;
        }
      }
      requireDemoMode('Reading consultations');
      return getStored(STORAGE_KEYS.CONSULTATIONS, initialConsultations);
    },

    submit: async (payload) => {
      const newId = payload.id || `con_${Date.now()}`;
      const itemToSave = {
        ...payload,
        id: newId,
        status: 'New',
        createdAt: new Date().toISOString(),
      };

      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.consultations.submit(itemToSave);
          if (remote) {
            if (DEMO_MODE) {
              const list = getStored(STORAGE_KEYS.CONSULTATIONS, initialConsultations);
              setStored(STORAGE_KEYS.CONSULTATIONS, [remote, ...list]);
            }
            return remote;
          }
        } catch (err) {
          console.warn('[API Consultations] Supabase submit fallback:', err.message);
          if (!DEMO_MODE) throw err;
        }
      }
      requireDemoMode('Submitting consultations');

      const list = getStored(STORAGE_KEYS.CONSULTATIONS, initialConsultations);
      const updated = [itemToSave, ...list];
      setStored(STORAGE_KEYS.CONSULTATIONS, updated);
      return itemToSave;
    },

    updateStatus: async (id, status, notes) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Updating consultations');
      const current = (await api.consultations.getAll()).find((item) => item.id === id);
      if (!current) throw new Error('Consultation inquiry not found');
      if (!isValidConsultationTransition(current.status, status)) {
        throw new Error(`Invalid consultation transition: ${current.status} → ${status}`);
      }
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.consultations.updateStatus(id, status, notes);
          if (remote) {
            const list = getStored(STORAGE_KEYS.CONSULTATIONS, initialConsultations);
            const idx = list.findIndex(c => c.id === id);
            if (idx !== -1) {
              list[idx] = remote;
              if (DEMO_MODE) setStored(STORAGE_KEYS.CONSULTATIONS, list);
            }
            return remote;
          }
        } catch (err) {
          if (!DEMO_MODE) throw err;
        }
      }

      const list = getStored(STORAGE_KEYS.CONSULTATIONS, initialConsultations);
      const item = list.find(c => c.id === id);
      if (!item) throw new Error('Consultation inquiry not found');

      item.status = status;
      if (notes !== undefined) {
        item.notes = notes;
      }
      item.updatedAt = new Date().toISOString();
      setStored(STORAGE_KEYS.CONSULTATIONS, list);
      return item;
    },

    delete: async (id) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Deleting consultations');
      if (supabaseClientManager.isConfigured()) {
        try {
          await supabaseService.consultations.delete(id);
        } catch (err) {
          if (!DEMO_MODE) throw err;
        }
      }
      const list = getStored(STORAGE_KEYS.CONSULTATIONS, initialConsultations);
      const filtered = list.filter(c => c.id !== id);
      setStored(STORAGE_KEYS.CONSULTATIONS, filtered);
      return true;
    },
  },

  // ==========================================
  // MEDIA LIBRARY API (Supabase Storage + Metadata)
  // ==========================================
  media: {
    getAll: async () => {
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.media.getAll();
          if (remote) {
            setStored(STORAGE_KEYS.MEDIA, remote);
            return remote;
          }
        } catch (err) {}
      }
      requireDemoMode('Reading media');
      return getStored(STORAGE_KEYS.MEDIA, initialMedia);
    },

    upload: async (title, url, category = 'General', size = '1.2 MB', filePath = null) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Creating media');
      const newItem = {
        id: `med_${Date.now()}`,
        title,
        url,
        size,
        category,
        filePath,
        uploadedAt: new Date().toISOString(),
      };

      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.media.create(newItem);
          if (remote) {
            const list = getStored(STORAGE_KEYS.MEDIA, initialMedia);
            setStored(STORAGE_KEYS.MEDIA, [remote, ...list]);
            return remote;
          }
        } catch (err) {}
      }

      const list = getStored(STORAGE_KEYS.MEDIA, initialMedia);
      const updated = [newItem, ...list];
      setStored(STORAGE_KEYS.MEDIA, updated);
      return newItem;
    },

    uploadFile: async (file, title = '', category = 'Insight Hero') => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Uploading media');
      let finalUrl = '';
      let filePath = null;

      if (supabaseClientManager.isConfigured()) {
        try {
          const uploaded = await supabaseService.media.uploadFile(file, 'insight-images');
          finalUrl = uploaded.url;
          filePath = uploaded.filePath;
        } catch (err) {
          console.warn('[API Media] Storage bucket upload failed, using DataURL fallback:', err);
        }
      }

      if (!finalUrl) {
        // DataURL fallback
        finalUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      }

      const formattedSize = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
      const assetTitle = title || file.name.replace(/\.[^/.]+$/, '');

      return await api.media.upload(assetTitle, finalUrl, category, formattedSize, filePath);
    },

    delete: async (id) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Deleting media');
      if (supabaseClientManager.isConfigured()) {
        try {
          await supabaseService.media.delete(id);
        } catch (err) {}
      }
      const list = getStored(STORAGE_KEYS.MEDIA, initialMedia);
      const filtered = list.filter(m => m.id !== id);
      setStored(STORAGE_KEYS.MEDIA, filtered);
      return true;
    },
  },

  // ==========================================
  // MIGRATION & SEEDING SYNC TO SUPABASE
  // ==========================================
  syncLocalDataToSupabase: async () => {
    if (!supabaseClientManager.isConfigured()) {
      throw new Error('Supabase is not configured. Please save your Project URL and Anon Key first.');
    }

    const insights = getStored(STORAGE_KEYS.INSIGHTS, initialInsights);
    const subscribers = getStored(STORAGE_KEYS.SUBSCRIBERS, initialSubscribers);
    const newsletters = getStored(STORAGE_KEYS.NEWSLETTERS, initialNewsletters);
    const consultations = getStored(STORAGE_KEYS.CONSULTATIONS, initialConsultations);

    let synced = { insights: 0, subscribers: 0, newsletters: 0, consultations: 0 };

    for (const ins of insights) {
      try {
        await supabaseService.insights.create(ins);
        synced.insights++;
      } catch {}
    }

    for (const sub of subscribers) {
      try {
        await supabaseService.subscribers.subscribe(sub.email, sub.source);
        synced.subscribers++;
      } catch {}
    }

    for (const nl of newsletters) {
      try {
        await supabaseService.newsletters.create(nl);
        synced.newsletters++;
      } catch {}
    }

    for (const con of consultations) {
      try {
        await supabaseService.consultations.submit(con);
        synced.consultations++;
      } catch {}
    }

    return synced;
  },

  // ==========================================
  // STAFF & RBAC API
  // ==========================================
  staff: {
    getAll: async () => {
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.staff.getAll();
          if (remote && remote.length > 0) {
            if (DEMO_MODE) setStored('kasm_staff_members_v3', remote);
            return remote;
          }
        } catch (err) {
          console.warn('[API Staff] Supabase query fallback:', err);
        }
      }

      requireDemoMode('Reading staff');
      return getStored('kasm_staff_members_v3', initialStaff);
    },

    getCurrentProfile: async (authUserId) => {
      if (!supabaseClientManager.isConfigured()) {
        throw new Error('Supabase is required for staff profiles.');
      }
      return supabaseService.staff.getCurrentProfile(authUserId);
    },

    create: async (member) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Creating staff');
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.staff.create(member);
          if (remote) {
            const list = await api.staff.getAll();
            setStored('kasm_staff_members_v3', [remote, ...list.filter(s => s.id !== remote.id)]);
            return remote;
          }
        } catch (err) {}
      }

      const list = await api.staff.getAll();
      const newItem = {
        id: `staff_${Date.now()}`,
        email: member.email.trim().toLowerCase(),
        name: member.name,
        role: member.role || 'Associate CA',
        avatarUrl: member.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        status: 'Active',
        createdAt: new Date().toISOString(),
      };
      const updated = [newItem, ...list.filter(s => s.email.toLowerCase() !== newItem.email)];
      setStored('kasm_staff_members_v3', updated);
      return newItem;
    },

    delete: async (id) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Deleting staff');
      if (supabaseClientManager.isConfigured()) {
        try {
          await supabaseService.staff.delete(id);
        } catch (err) {}
      }
      const list = await api.staff.getAll();
      const filtered = list.filter(s => s.id !== id);
      setStored('kasm_staff_members_v3', filtered);
      return true;
    },
  },

  notifications: {
    sendContactInquiry: (payload) => emailService.sendContactInquiry(payload),
    sendConsultationEmail: (payload) => emailService.sendConsultationEmail(payload),
  },

  settings: {
    getEmailConfig: () => emailService.getConfig(),
    saveEmailConfig: (config) => emailService.saveConfig(config),
    testEmailDispatch: (email) => emailService.testDispatch(email),
    getSupabaseConfig: () => supabaseClientManager.getConfig(),
    saveSupabaseConfig: (config) => supabaseClientManager.saveConfig(config),
    testSupabaseConnection: (url, anonKey) => supabaseClientManager.testConnection(url, anonKey),
    getSupabaseSchemaSQL: () => supabaseClientManager.getSupabaseSchemaSQL(),
    sendResendTestEmail: (email) => resendService.sendTestEmail(email),
  },

  // ==========================================
  // AUTH USER API
  // ==========================================
  auth: {
    isConfigured: () => supabaseClientManager.isConfigured(),
    getSession: () => supabaseService.auth.getSession(),
    onAuthStateChange: (callback) => supabaseService.auth.onAuthStateChange(callback),
    signInWithGoogle: () => supabaseService.auth.signInWithGoogle(),
    signOut: () => supabaseService.auth.signOut(),
    getCurrentUser: () => null,
    loginAsDefaultAdmin: () => {
      throw new Error('Local admin sessions have been removed. Use Supabase Google OAuth.');
    },
    loginWithEmail: async () => {
      throw new Error('Simulated staff login has been removed. Use Supabase Google OAuth.');
    },
    setUserSession: () => {},

    logout: async () => {
      localStorage.removeItem(STORAGE_KEYS.USER);
      if (supabaseClientManager.isConfigured()) {
        try {
          await supabaseService.auth.signOut();
        } catch {}
      }
    },
  },
};

