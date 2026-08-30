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

export const NewsletterStatuses = ['Draft', 'Scheduled', 'Sent'];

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
