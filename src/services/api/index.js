import {
  initialInsights,
  initialNewsletters,
  initialSubscribers,
  initialConsultations,
  initialMedia,
  initialUser,
} from '../../data/mockData';

const STORAGE_KEYS = {
  INSIGHTS: 'kasm_insights_v2',
  NEWSLETTERS: 'kasm_newsletters_v2',
  SUBSCRIBERS: 'kasm_subscribers_v2',
  CONSULTATIONS: 'kasm_consultations_v2',
  MEDIA: 'kasm_media_v2',
  USER: 'kasm_auth_user_v2',
};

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
  // Insights API
  insights: {
    getAll: async (filterPublishedOnly = false) => {
      const list = getStored(STORAGE_KEYS.INSIGHTS, initialInsights);
      if (filterPublishedOnly) {
        const now = new Date().toISOString();
        return list.filter(item => item.status === 'Published' && item.publishAt <= now);
      }
      return list;
    },

    getBySlug: async (slug) => {
      const list = await api.insights.getAll();
      return list.find(item => item.slug === slug || item.id === slug);
    },

    create: async (payload) => {
      const list = await api.insights.getAll();
      const newInsight = {
        ...payload,
        id: `ins_${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const updatedList = [newInsight, ...list];
      setStored(STORAGE_KEYS.INSIGHTS, updatedList);
      return newInsight;
    },

    update: async (id, updates) => {
      const list = await api.insights.getAll();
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
      const list = await api.insights.getAll();
      const filtered = list.filter(item => item.id !== id);
      setStored(STORAGE_KEYS.INSIGHTS, filtered);
      return true;
    },
  },

  // Newsletters API
  newsletters: {
    getAll: async () => {
      return getStored(STORAGE_KEYS.NEWSLETTERS, initialNewsletters);
    },

    getById: async (id) => {
      const list = await api.newsletters.getAll();
      return list.find(item => item.id === id);
    },

    create: async (payload) => {
      const list = await api.newsletters.getAll();
      const newNl = {
        ...payload,
        id: `nl_${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const updatedList = [newNl, ...list];
      setStored(STORAGE_KEYS.NEWSLETTERS, updatedList);
      return newNl;
    },

    update: async (id, updates) => {
      const list = await api.newsletters.getAll();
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
      const subscribers = await api.subscribers.getAll();
      const activeCount = subscribers.filter(s => s.status === 'Active').length;
      
      return api.newsletters.update(id, {
        status: 'Sent',
        sentAt: new Date().toISOString(),
        recipientCount: activeCount || 1,
        openRate: Math.floor(Math.random() * 20) + 40,
        clickRate: Math.floor(Math.random() * 15) + 10,
      });
    },

    delete: async (id) => {
      const list = await api.newsletters.getAll();
      const filtered = list.filter(item => item.id !== id);
      setStored(STORAGE_KEYS.NEWSLETTERS, filtered);
      return true;
    },
  },

  // Subscribers API
  subscribers: {
    getAll: async () => {
      return getStored(STORAGE_KEYS.SUBSCRIBERS, initialSubscribers);
    },

    subscribe: async (email, source = 'Website Form') => {
      const list = await api.subscribers.getAll();
      const existing = list.find(s => s.email.toLowerCase() === email.toLowerCase());

      if (existing) {
        if (existing.status === 'Active') {
          return { success: true, message: 'You are already actively subscribed to KASM & Co. Financial Intelligence.', subscriber: existing };
        } else {
          // Re-activate
          existing.status = 'Active';
          existing.subscribedAt = new Date().toISOString();
          setStored(STORAGE_KEYS.SUBSCRIBERS, list);
          return { success: true, message: 'Welcome back! Your subscription has been reactivated.', subscriber: existing };
        }
      }

      const newSubscriber = {
        id: `sub_${Date.now()}`,
        email: email.trim().toLowerCase(),
        status: 'Active',
        subscribedAt: new Date().toISOString(),
        source,
      };

      const updated = [newSubscriber, ...list];
      setStored(STORAGE_KEYS.SUBSCRIBERS, updated);
      return { success: true, message: 'Successfully subscribed to KASM & Co. Weekly Financial Briefings.', subscriber: newSubscriber };
    },

    toggleStatus: async (id) => {
      const list = await api.subscribers.getAll();
      const target = list.find(s => s.id === id);
      if (!target) throw new Error('Subscriber not found');

      target.status = target.status === 'Active' ? 'Unsubscribed' : 'Active';
      if (target.status === 'Unsubscribed') {
        target.unsubscribedAt = new Date().toISOString();
      }
      setStored(STORAGE_KEYS.SUBSCRIBERS, list);
      return target;
    },

    delete: async (id) => {
      const list = await api.subscribers.getAll();
      const filtered = list.filter(s => s.id !== id);
      setStored(STORAGE_KEYS.SUBSCRIBERS, filtered);
      return true;
    },
  },

  // Consultations API
  consultations: {
    getAll: async () => {
      return getStored(STORAGE_KEYS.CONSULTATIONS, initialConsultations);
    },

    submit: async (payload) => {
      const list = await api.consultations.getAll();
      const newInquiry = {
        ...payload,
        id: `con_${Date.now()}`,
        status: 'New',
        createdAt: new Date().toISOString(),
      };
      const updated = [newInquiry, ...list];
      setStored(STORAGE_KEYS.CONSULTATIONS, updated);
      return newInquiry;
    },

    updateStatus: async (id, status, notes) => {
      const list = await api.consultations.getAll();
      const item = list.find(c => c.id === id);
      if (!item) throw new Error('Consultation inquiry not found');
      
      item.status = status;
      if (notes !== undefined) {
        item.notes = notes;
      }
      setStored(STORAGE_KEYS.CONSULTATIONS, list);
      return item;
    },

    delete: async (id) => {
      const list = await api.consultations.getAll();
      const filtered = list.filter(c => c.id !== id);
      setStored(STORAGE_KEYS.CONSULTATIONS, filtered);
      return true;
    },
  },

  // Media Library API
  media: {
    getAll: async () => {
      return getStored(STORAGE_KEYS.MEDIA, initialMedia);
    },

    upload: async (title, url, category = 'General', size = '1.2 MB') => {
      const list = await api.media.getAll();
      const newItem = {
        id: `med_${Date.now()}`,
        title,
        url,
        size,
        category,
        uploadedAt: new Date().toISOString(),
      };
      const updated = [newItem, ...list];
      setStored(STORAGE_KEYS.MEDIA, updated);
      return newItem;
    },

    delete: async (id) => {
      const list = await api.media.getAll();
      const filtered = list.filter(m => m.id !== id);
      setStored(STORAGE_KEYS.MEDIA, filtered);
      return true;
    },
  },

  // Auth User API
  auth: {
    getCurrentUser: () => {
      const stored = localStorage.getItem(STORAGE_KEYS.USER);
      if (!stored) return null;
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    },

    loginAsDefaultAdmin: () => {
      const user = { ...initialUser, lastLoginAt: new Date().toISOString() };
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      return user;
    },

    loginWithEmail: (email, name) => {
      const user = {
        id: `usr_${Date.now()}`,
        googleId: `google_${Date.now()}`,
        name: name || 'Authorized Partner',
        email: email.trim().toLowerCase(),
        profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        role: email.includes('admin') || email === 'anshuagrawal437@gmail.com' ? 'Managing Partner' : 'Associate CA',
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      return user;
    },

    logout: () => {
      localStorage.removeItem(STORAGE_KEYS.USER);
    },
  },
};
