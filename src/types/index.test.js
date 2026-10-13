import { describe, expect, it } from 'vitest';
import {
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

describe('consultation lifecycle', () => {
  it('allows forward progress and archival', () => {
    expect(isValidConsultationTransition('New', 'In Progress')).toBe(true);
    expect(isValidConsultationTransition('Contacted', 'Completed')).toBe(true);
    expect(isValidConsultationTransition('New', 'Archived')).toBe(true);
  });

  it('rejects invalid backward transitions', () => {
    expect(isValidConsultationTransition('Completed', 'New')).toBe(false);
    expect(isValidConsultationTransition('Archived', 'In Progress')).toBe(false);
  });
});
