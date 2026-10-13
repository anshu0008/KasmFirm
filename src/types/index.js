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

export const ConsultationStatuses = ['New', 'In Progress', 'Contacted', 'Completed', 'Archived'];

export const SubscriberStatuses = ['Active', 'Unsubscribed'];

export const UserRoles = {
  MANAGING_PARTNER: 'Managing Partner',
  SENIOR_PARTNER: 'Senior Partner',
  STAFF_ASSOCIATE: 'Associate CA',
};

export const PermissionModules = [
  { id: 'view_dashboard', label: 'Executive Dashboard Access', description: 'View analytics, stats, and recent consultation tickets' },
  { id: 'manage_insights', label: 'Insights & Articles Management', description: 'Create, edit, and draft thought leadership articles' },
  { id: 'publish_insights', label: 'Publish & Delete Articles', description: 'Publish articles to live website and remove articles' },
  { id: 'manage_media', label: 'Media Library & Uploads', description: 'Upload cover photos, charts, and media assets' },
  { id: 'manage_newsletters', label: 'Newsletter Campaigns Editor', description: 'Compose and edit email campaign issues' },
  { id: 'broadcast_newsletters', label: 'Broadcast Newsletters', description: 'Dispatch bulk newsletter emails to subscribers' },
  { id: 'manage_subscribers', label: 'Subscribers Database & Export', description: 'View subscriber records and export CSV lists' },
  { id: 'manage_consultations', label: 'Consultation Inquiries', description: 'View and update client advisory inquiry requests' },
  { id: 'manage_settings', label: 'Settings & Security Portal', description: 'Manage API keys, email gateways, and credentials' },
  { id: 'manage_staff_roles', label: 'Staff Roles & Permissions', description: 'Modify access rights, invite personnel, and edit whitelist' },
];

export const DefaultRolePermissions = {
  [UserRoles.MANAGING_PARTNER]: [
    'view_dashboard',
    'manage_insights',
    'publish_insights',
    'manage_media',
    'manage_newsletters',
    'broadcast_newsletters',
    'manage_subscribers',
    'manage_consultations',
    'manage_settings',
    'manage_staff_roles',
  ],
  [UserRoles.SENIOR_PARTNER]: [
    'view_dashboard',
    'manage_insights',
    'publish_insights',
    'manage_media',
    'manage_newsletters',
    'broadcast_newsletters',
    'manage_subscribers',
    'manage_consultations',
  ],
  [UserRoles.STAFF_ASSOCIATE]: [
    'manage_insights',
    'manage_media',
  ],
};

export const RolePermissions = DefaultRolePermissions;

export const InsightStatuses = ['Draft', 'Scheduled', 'Published', 'Archived'];

export const normalizeAuthor = (author) => {
  if (author && typeof author === 'object') {
    return {
      name: author.name || 'KASM Editorial Desk',
      role: author.role || 'Chartered Accountants',
      image: author.image || author.avatarUrl || '',
    };
  }
  return {
    name: author || 'KASM Editorial Desk',
    role: 'Chartered Accountants',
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
});

export const isValidConsultationTransition = (currentStatus, nextStatus) => {
  if (nextStatus === 'Archived') return ConsultationStatuses.includes(currentStatus);
  const allowed = {
    New: ['New', 'In Progress'],
    'In Progress': ['In Progress', 'Contacted', 'Completed'],
    Contacted: ['Contacted', 'In Progress', 'Completed'],
    Completed: ['Completed'],
    Archived: ['Archived'],
  };
  return Boolean(allowed[currentStatus]?.includes(nextStatus));
};
