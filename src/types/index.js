// JavaScript Type Constants and Helper Definitions for KASM & Co.

export const InsightCategories = [
  'Tax',
  'GST',
  'Audit',
  'Corporate Law',
  'Strategy',
  'Startup Advisory',
  'NRI Taxation',
  'FEMA & Cross-Border',
];

export const NewsletterStatuses = ['Draft', 'Scheduled', 'Sending', 'Sent', 'Failed'];

export const ConsultationStatuses = ['Open', 'Assigned', 'Pending', 'Completed', 'Archived'];
export const ConsultationKinds = ['general', 'personal'];

export const SubscriberStatuses = ['Active', 'Unsubscribed'];

export const UserRoles = {
  MANAGING_PARTNER: 'Managing Partner',
  SENIOR_PARTNER: 'Senior Partner',
  STAFF_ASSOCIATE: 'Associate CA',
  SYSTEM_SUPPORT: 'System Support',
};

export function homePathForRole(role) {
  if (role === UserRoles.STAFF_ASSOCIATE) return '/admin/insights';
  return '/admin';
}

export const PermissionModules = [
  { id: 'view_dashboard', label: 'Executive Dashboard Access', description: 'View analytics, stats, and recent consultation tickets' },
  { id: 'manage_insights', label: 'Insights & Articles Management', description: 'Create, edit, and draft thought leadership articles' },
  { id: 'publish_insights', label: 'Publish & Delete Articles', description: 'Publish articles to live website and remove articles' },
  { id: 'manage_media', label: 'Media Library & Uploads', description: 'Upload cover photos, charts, and media assets' },
  { id: 'manage_newsletters', label: 'Newsletter Campaigns Editor', description: 'Compose and edit email campaign issues' },
  { id: 'broadcast_newsletters', label: 'Broadcast Newsletters', description: 'Dispatch bulk newsletter emails to subscribers' },
  { id: 'manage_subscribers', label: 'Subscribers Database & Export', description: 'View subscriber records and export CSV lists' },
  { id: 'manage_consultations', label: 'Consultation Inquiries', description: 'View and update client advisory inquiry requests' },
  { id: 'manage_settings', label: 'Settings & Security Portal', description: 'Connection status and portal configuration' },
  { id: 'manage_staff_roles', label: 'Staff Roles & Permissions', description: 'Modify access rights, invite personnel, and edit whitelist' },
];

const businessPermissions = [
  'view_dashboard',
  'manage_insights',
  'publish_insights',
  'manage_media',
  'manage_newsletters',
  'broadcast_newsletters',
  'manage_subscribers',
  'manage_consultations',
];

export const DefaultRolePermissions = {
  [UserRoles.SYSTEM_SUPPORT]: [
    ...businessPermissions,
    'manage_staff_roles',
    'manage_settings',
  ],
  [UserRoles.MANAGING_PARTNER]: [
    ...businessPermissions,
    'manage_staff_roles',
  ],
  [UserRoles.SENIOR_PARTNER]: businessPermissions,
  [UserRoles.STAFF_ASSOCIATE]: [
    'manage_insights',
    'manage_media',
  ],
};

export const RolePermissions = DefaultRolePermissions;

export const InsightStatuses = ['Draft', 'Scheduled', 'Published', 'Archived'];

export const normalizeAuthor = (author) => {
  let value = author;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === 'object') value = parsed;
      } catch {
        /* keep plain name string */
      }
    }
    if (typeof value === 'string') {
      return {
        name: trimmed || 'KASM Editorial Desk',
        role: 'Chartered Accountants',
        initials: (trimmed || 'K').slice(0, 1).toUpperCase(),
        avatar: '',
        image: '',
      };
    }
  }

  if (value && typeof value === 'object') {
    const name = typeof value.name === 'string' && value.name.trim()
      ? value.name.trim()
      : 'KASM Editorial Desk';
    const avatar = value.avatar || value.image || value.avatarUrl || '';
    return {
      name,
      role: typeof value.role === 'string' ? value.role : 'Chartered Accountants',
      initials:
        (typeof value.initials === 'string' && value.initials)
          || name.slice(0, 1).toUpperCase(),
      avatar,
      image: avatar,
    };
  }

  return {
    name: 'KASM Editorial Desk',
    role: 'Chartered Accountants',
    initials: 'K',
    avatar: '',
    image: '',
  };
};

export const normalizeInsight = (item = {}) => {
  const readTimeMinutes = Number(
    item.readTimeMinutes || String(item.readTime || '').match(/\d+/)?.[0] || 5,
  );
  return {
    ...item,
    author: normalizeAuthor(item.author),
    featuredImage: item.featuredImage || item.coverImage || '',
    readTimeMinutes,
    tags: Array.isArray(item.tags) ? item.tags : [],
    keyImplications: Array.isArray(item.keyImplications) ? item.keyImplications : [],
    featured: Boolean(item.featured),
    isDailyTake: Boolean(item.isDailyTake),
    status: item.status || 'Draft',
  };
};

export const normalizeNewsletter = (item = {}) => ({
  ...item,
  title: item.title || item.subject || '',
  previewText: item.previewText || item.introduction || '',
  introduction: item.introduction || item.previewText || '',
  content: item.content || item.contentText || '',
  contentText: item.contentText || item.content || '',
  contentHtml: item.contentHtml || '',
  audience: item.audience || 'All Active Subscribers',
  status: item.status || 'Draft',
  recipientCount: Number(item.recipientCount || 0),
  cadence: item.cadence || '',
  sendWeekday: Number.isInteger(item.sendWeekday) ? item.sendWeekday : null,
  sendDay: Number.isInteger(item.sendDay) ? item.sendDay : null,
  sendTime: item.sendTime || '',
  attachmentPath: item.attachmentPath || '',
  attachmentName: item.attachmentName || '',
  attachmentSize: Number(item.attachmentSize || 0),
  attachmentType: item.attachmentType || '',
});

export const isValidConsultationTransition = (currentStatus, nextStatus) => {
  if (currentStatus === nextStatus) return true;
  if (nextStatus === 'Archived') return ConsultationStatuses.includes(currentStatus) && currentStatus !== 'Archived';
  const allowed = {
    Open: ['Assigned'],
    Assigned: ['Pending', 'Open'],
    Pending: ['Completed'],
    Completed: [],
    Archived: [],
  };
  return Boolean(allowed[currentStatus]?.includes(nextStatus));
};

export const consultationStatusColor = (status) => {
  if (status === 'Completed') return 'success';
  if (status === 'Assigned' || status === 'Pending') return 'warning';
  if (status === 'Archived') return 'secondary';
  return 'primary';
};
