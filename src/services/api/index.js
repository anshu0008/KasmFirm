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
import { applyTicketAction } from '../consultations/ticketWorkflow';
import { safeDocumentName, validateDocument } from '../consultations/documents';
import { validateLetterFile } from '../newsletters/files';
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

// Production keeps no records in the browser. Remove anything an earlier build left behind.
if (!DEMO_MODE) {
  try {
    ['kasm_staff_members_v3', ...Object.values(STORAGE_KEYS)].forEach((key) => localStorage.removeItem(key));
  } catch {
    /* storage unavailable */
  }
}

// Safe LocalStorage helpers. Demo mode only: in production every write is dropped.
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
  if (!DEMO_MODE) return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn(`Failed to set stored item ${key}:`, err);
  }
}

export const api = {
  // ==========================================
  // INSIGHTS API (Supabase + demo fallback)
  // ==========================================
  insights: {
    getAll: async (filterPublishedOnly = false) => {
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.insights.getAll(filterPublishedOnly);
          if (remote) {
            if (!filterPublishedOnly) setStored(STORAGE_KEYS.INSIGHTS, remote);
            return remote;
          }
        } catch (err) {
          if (!DEMO_MODE) throw err;
          console.warn('[API Insights] Supabase query fallback to local:', err.message);
        }
      }

      requireDemoMode('Reading insights');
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
          if (!DEMO_MODE) throw err;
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
          if (remote) return remote;
        } catch (err) {
          if (!DEMO_MODE) throw err;
          console.warn('[API Insights] Supabase create fallback:', err.message);
        }
      }

      requireDemoMode('Creating insights');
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
          if (remote) return remote;
        } catch (err) {
          if (!DEMO_MODE) throw err;
          console.warn('[API Insights] Supabase update fallback:', err.message);
        }
      }

      requireDemoMode('Updating insights');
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
          return true;
        } catch (err) {
          if (!DEMO_MODE) throw err;
          console.warn('[API Insights] Supabase delete error:', err.message);
        }
      }

      requireDemoMode('Deleting insights');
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
          if (!DEMO_MODE) throw err;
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
        } catch (err) {
          if (!DEMO_MODE) throw err;
        }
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
          if (remote) return remote;
        } catch (err) {
          console.warn('[API Newsletters] Supabase create fallback:', err.message);
          if (!DEMO_MODE) throw err;
        }
      }

      requireDemoMode('Creating newsletters');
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
          if (remote) return remote;
        } catch (err) {
          console.warn('[API Newsletters] Supabase update fallback:', err.message);
          if (!DEMO_MODE) throw err;
        }
      }

      requireDemoMode('Updating newsletters');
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

    // Replace the uploaded letter file. The new file is stored and linked before the old one is
    // removed, so a failure never leaves the newsletter pointing at nothing.
    attachFile: async (id, file, previousPath = '') => {
      const problem = validateLetterFile(file);
      if (problem) throw new Error(problem);
      if (!supabaseClientManager.isConfigured()) {
        throw new Error('Letter files need a Supabase connection.');
      }
      const path = await supabaseService.newsletters.uploadFile(id, file, `${Date.now()}-${safeDocumentName(file.name)}`);
      try {
        const saved = await supabaseService.newsletters.setAttachment(id, {
          path,
          name: file.name,
          size: file.size,
          type: file.type,
        });
        if (previousPath) await supabaseService.newsletters.removeFile(previousPath).catch(() => {});
        return saved;
      } catch (err) {
        await supabaseService.newsletters.removeFile(path).catch(() => {});
        throw err;
      }
    },

    removeAttachment: async (id, path) => {
      const saved = await supabaseService.newsletters.setAttachment(id, null);
      if (path) await supabaseService.newsletters.removeFile(path).catch(() => {});
      return saved;
    },

    getAttachmentUrl: async (path) => {
      if (!path) throw new Error('This newsletter has no uploaded file.');
      return supabaseService.newsletters.getFileUrl(path);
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
          const existing = await supabaseService.newsletters.getById(id);
          await supabaseService.newsletters.delete(id);
          if (existing?.attachmentPath) {
            await supabaseService.newsletters.removeFile(existing.attachmentPath).catch(() => {});
          }
          return true;
        } catch (err) {
          if (!DEMO_MODE) throw err;
        }
      }
      requireDemoMode('Deleting newsletters');
      const list = getStored(STORAGE_KEYS.NEWSLETTERS, initialNewsletters);
      const filtered = list.filter(item => item.id !== id);
      setStored(STORAGE_KEYS.NEWSLETTERS, filtered);
      return true;
    },
  },

  // ==========================================
  // SUBSCRIBERS API (Supabase + demo fallback)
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
          if (remoteRes) return remoteRes;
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
          if (remote) return remote;
        } catch (err) {
          if (!DEMO_MODE) throw err;
        }
      }

      requireDemoMode('Updating subscribers');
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
          return true;
        } catch (err) {
          if (!DEMO_MODE) throw err;
        }
      }
      requireDemoMode('Deleting subscribers');
      const list = getStored(STORAGE_KEYS.SUBSCRIBERS, initialSubscribers);
      const filtered = list.filter(s => s.id !== id);
      setStored(STORAGE_KEYS.SUBSCRIBERS, filtered);
      return true;
    },
  },

  // ==========================================
  // CONSULTATIONS API (Supabase + demo fallback)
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
        status: 'Open',
        kind: payload.kind || 'general',
        createdAt: new Date().toISOString(),
      };

      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.consultations.submit(itemToSave);
          if (remote) return remote;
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
          if (remote) return remote;
        } catch (err) {
          if (!DEMO_MODE) throw err;
        }
      }

      requireDemoMode('Updating consultations');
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

    getDocumentUrl: async (path) => {
      if (!path) throw new Error('This ticket has no document.');
      return supabaseService.consultations.getDocumentUrl(path);
    },

    applyAction: async (id, action, input = {}) => {
      const current = (await api.consultations.getAll()).find((item) => item.id === id);
      if (!current) throw new Error('Consultation inquiry not found');
      const patch = applyTicketAction(current, action, input);
      if (!isValidConsultationTransition(current.status, patch.status)) {
        throw new Error(`Invalid consultation transition: ${current.status} → ${patch.status}`);
      }

      const persistLocal = (next) => {
        if (!DEMO_MODE) return next;
        const list = getStored(STORAGE_KEYS.CONSULTATIONS, initialConsultations);
        const index = list.findIndex((item) => item.id === id);
        if (index !== -1) {
          list[index] = next;
          setStored(STORAGE_KEYS.CONSULTATIONS, list);
        }
        return next;
      };

      let uploaded = null;
      if (action === 'complete' && input.file) {
        const problem = validateDocument(input.file);
        if (problem) throw new Error(problem);
        if (!supabaseClientManager.isConfigured()) {
          throw new Error('Private documents need a Supabase connection.');
        }
        uploaded = await supabaseService.consultations.uploadDocument(
          id,
          input.file,
          `${Date.now()}-${safeDocumentName(input.file.name)}`,
        );
        Object.assign(patch, uploaded);
      }

      let updated = current;
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.consultations.updateTicket(id, patch);
          if (!remote) throw new Error('The ticket could not be updated. Please try again.');
          updated = persistLocal(remote);
        } catch (err) {
          if (uploaded) {
            await supabaseService.consultations.removeDocument(uploaded.documentPath).catch(() => {});
          }
          if (!DEMO_MODE) throw err;
        }
      } else {
        requireDemoMode('Updating consultations');
        updated = persistLocal({
          ...current,
          ...patch,
          updatedAt: new Date().toISOString(),
        });
      }

      if (action === 'claim' && supabaseClientManager.isConfigured()) {
        try {
          const meet = await supabaseService.calendar.createMeet(updated.id);
          updated = persistLocal({
            ...updated,
            meetUrl: meet.meetUrl || updated.meetUrl || '',
            calendarEventId: meet.calendarEventId || updated.calendarEventId || '',
            meetReason: meet.reason || (meet.meetUrl ? '' : 'google_failed'),
          });
        } catch (err) {
          updated = { ...updated, meetReason: err.message || 'google_failed' };
        }

        if (updated.meetUrl) {
          try {
            const mailed = await supabaseService.notices.send('claim', updated.id);
            updated = { ...updated, clientMailed: Boolean(mailed?.sent) };
          } catch (err) {
            console.warn('[API Consultations] Claim confirmation failed:', err.message);
            updated = { ...updated, clientMailed: false };
          }
        }
      }

      if (action === 'reject') {
        try {
          await supabaseService.notices.send('reject', updated.id, patch.rejectionNote);
        } catch (err) {
          console.warn('[API Consultations] Rejection notice failed:', err.message);
        }
      }

      return updated;
    },

    delete: async (id) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Deleting consultations');
      if (supabaseClientManager.isConfigured()) {
        try {
          await supabaseService.consultations.delete(id);
          return true;
        } catch (err) {
          if (!DEMO_MODE) throw err;
        }
      }
      requireDemoMode('Deleting consultations');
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
        } catch (err) {
          if (!DEMO_MODE) throw err;
        }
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
          if (remote) return remote;
        } catch (err) {
          if (!DEMO_MODE) throw err;
        }
      }

      requireDemoMode('Creating media');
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
          // A data-URL copy of the image must never be saved as a production asset.
          if (!DEMO_MODE) throw err;
          console.warn('[API Media] Storage bucket upload failed, using DataURL fallback (demo only):', err);
        }
      }

      if (!finalUrl) {
        // DataURL fallback (demo mode only)
        requireDemoMode('Uploading media');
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
          return true;
        } catch (err) {
          if (!DEMO_MODE) throw err;
        }
      }
      requireDemoMode('Deleting media');
      const list = getStored(STORAGE_KEYS.MEDIA, initialMedia);
      const filtered = list.filter(m => m.id !== id);
      setStored(STORAGE_KEYS.MEDIA, filtered);
      return true;
    },
  },

  // ==========================================
  // STAFF & RBAC API
  // ==========================================
  staff: {
    getAll: async () => {
      if (!supabaseClientManager.isConfigured()) {
        requireDemoMode('Reading staff');
        return getStored('kasm_staff_members_v3', initialStaff);
      }
      const remote = await supabaseService.staff.getAll();
      return remote || [];
    },

    listAssignees: async () => {
      if (supabaseClientManager.isConfigured()) {
        try {
          const remote = await supabaseService.staff.listAssignees();
          if (remote) return remote;
        } catch (err) {
          if (!DEMO_MODE) throw err;
        }
      }
      requireDemoMode('Reading staff');
      return getStored('kasm_staff_members_v3', initialStaff)
        .filter((item) => item.status !== 'Inactive')
        .map((item) => ({ id: item.id, name: item.name, role: item.role }));
    },

    getCurrentProfile: async (authUserId) => {
      if (!supabaseClientManager.isConfigured()) {
        throw new Error('Supabase is required for staff profiles.');
      }
      return supabaseService.staff.getCurrentProfile(authUserId);
    },

    linkMyProfile: async () => {
      if (!supabaseClientManager.isConfigured()) {
        throw new Error('Supabase is required for staff profiles.');
      }
      return supabaseService.staff.linkMyProfile();
    },

    create: async (member) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Creating staff');
      if (supabaseClientManager.isConfigured()) {
        return supabaseService.staff.create(member);
      }
      const list = getStored('kasm_staff_members_v3', initialStaff);
      const newItem = {
        id: `staff_${Date.now()}`,
        email: member.email.trim().toLowerCase(),
        name: member.name,
        role: member.role || 'Associate CA',
        status: 'Active',
        createdAt: new Date().toISOString(),
      };
      setStored('kasm_staff_members_v3', [newItem, ...list.filter((item) => item.email !== newItem.email)]);
      return newItem;
    },

    updateRole: async (id, role) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Updating staff');
      return supabaseService.staff.updateRole(id, role);
    },

    delete: async (id) => {
      if (!supabaseClientManager.isConfigured()) requireDemoMode('Deleting staff');
      if (supabaseClientManager.isConfigured()) {
        return supabaseService.staff.delete(id);
      }
      const list = getStored('kasm_staff_members_v3', initialStaff);
      setStored('kasm_staff_members_v3', list.filter((item) => item.id !== id));
      return true;
    },
  },

  settings: {
    getNotificationEmail: () => supabaseService.settings.getNotificationEmail(),
    saveNotificationEmail: (email) => supabaseService.settings.setNotificationEmail(email),
    getDailyReport: () => supabaseService.dailyReport.get(),
    saveDailyReport: (input) => supabaseService.dailyReport.save(input),
    sendDailyReportTest: () => supabaseService.dailyReport.sendTest(),
    getSupabaseConfig: () => supabaseClientManager.getConfig(),
    saveSupabaseConfig: (config) => supabaseClientManager.saveConfig(config),
    testSupabaseConnection: (url, anonKey) => supabaseClientManager.testConnection(url, anonKey),
    getSupabaseSchemaSQL: () => supabaseClientManager.getSupabaseSchemaSQL(),
  },

  calendar: {
    getStatus: () => supabaseService.calendar.getStatus(),
    startConnect: () => supabaseService.calendar.startConnect(),
    disconnect: () => supabaseService.calendar.disconnect(),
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
