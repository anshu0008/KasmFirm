import { describe, expect, it } from 'vitest';
import {
  mapInsightFromSupabase,
  mapInsightToSupabase,
  mapNewsletterFromSupabase,
  mapNewsletterToSupabase,
} from './supabaseService';

describe('Supabase model adapters', () => {
  it('round-trips rich insight fields', () => {
    const record = mapInsightToSupabase({
      id: 'ins_1',
      title: 'Title',
      slug: 'title',
      summary: 'Summary',
      content: 'Body',
      category: 'Tax',
      author: { name: 'A', role: 'Partner' },
      readTimeMinutes: 6,
      featuredImage: '/image.jpg',
      firmTake: 'Take',
      keyImplications: ['One'],
      isDailyTake: true,
    });
    const result = mapInsightFromSupabase(record);
    expect(result.author).toEqual(expect.objectContaining({ name: 'A', role: 'Partner' }));
    expect(result.featuredImage).toBe('/image.jpg');
    expect(result.keyImplications).toEqual(['One']);
  });

  it('maps newsletter text consistently', () => {
    const record = mapNewsletterToSupabase({
      id: 'nl_1',
      subject: 'Subject',
      previewText: 'Preview',
      contentText: 'Body',
    });
    const result = mapNewsletterFromSupabase(record);
    expect(result.content).toBe('Body');
    expect(result.previewText).toBe('Preview');
  });
});
