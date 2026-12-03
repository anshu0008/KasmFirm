import { describe, expect, it } from 'vitest';
import {
  DefaultRolePermissions,
  UserRoles,
  homePathForRole,
  isValidConsultationTransition,
  normalizeInsight,
  normalizeNewsletter,
} from './index';

describe('domain normalization', () => {
  it('normalizes legacy insight fields', () => {
    const result = normalizeInsight({
      author: 'Editorial Desk',
      coverImage: '/cover.jpg',
      readTime: '7 min read',
    });
    expect(result.author.name).toBe('Editorial Desk');
    expect(result.featuredImage).toBe('/cover.jpg');
    expect(result.readTimeMinutes).toBe(7);
  });

  it('normalizes legacy newsletter content', () => {
    const result = normalizeNewsletter({
      subject: 'Update',
      introduction: 'Preview',
      content: 'Body',
    });
    expect(result.previewText).toBe('Preview');
    expect(result.contentText).toBe('Body');
  });
});

describe('staff roles', () => {
  it('gives system support every module and lets managing partners add staff', () => {
    expect(DefaultRolePermissions[UserRoles.SYSTEM_SUPPORT]).toContain('manage_settings');
    expect(DefaultRolePermissions[UserRoles.SYSTEM_SUPPORT]).toContain('view_dashboard');
    expect(DefaultRolePermissions[UserRoles.SYSTEM_SUPPORT]).toContain('manage_consultations');
    expect(DefaultRolePermissions[UserRoles.MANAGING_PARTNER]).toContain('manage_staff_roles');
    expect(DefaultRolePermissions[UserRoles.MANAGING_PARTNER]).not.toContain('manage_settings');
  });

  it('sends each role to its home screen', () => {
    expect(homePathForRole(UserRoles.SYSTEM_SUPPORT)).toBe('/admin');
    expect(homePathForRole(UserRoles.STAFF_ASSOCIATE)).toBe('/admin/insights');
    expect(homePathForRole(UserRoles.MANAGING_PARTNER)).toBe('/admin');
  });
});

describe('consultation lifecycle', () => {
  it('allows the ticket to be assigned, claimed, completed, or hidden', () => {
    expect(isValidConsultationTransition('Open', 'Assigned')).toBe(true);
    expect(isValidConsultationTransition('Assigned', 'Pending')).toBe(true);
    expect(isValidConsultationTransition('Assigned', 'Open')).toBe(true);
    expect(isValidConsultationTransition('Pending', 'Completed')).toBe(true);
    expect(isValidConsultationTransition('Open', 'Archived')).toBe(true);
  });

  it('rejects skipping the claim and reopening a finished ticket', () => {
    expect(isValidConsultationTransition('Open', 'Completed')).toBe(false);
    expect(isValidConsultationTransition('Open', 'Pending')).toBe(false);
    expect(isValidConsultationTransition('Completed', 'Open')).toBe(false);
    expect(isValidConsultationTransition('Archived', 'Assigned')).toBe(false);
  });
});
