/* eslint-disable import/first -- vi.mock must be declared before importing the module under test. */
import { describe, expect, it, vi } from 'vitest';

// catalogue.ts imports requireSupabase from @/lib/supabase, which transitively
// loads Expo native modules unavailable in the node test environment. The
// mappers under test are pure, so stub the client factory.
vi.mock('@/lib/supabase', () => ({
  requireSupabase: () => {
    throw new Error('Supabase is not configured in tests');
  },
  isSupabaseConfigured: false,
  supabase: null,
  supabaseConfig: { url: '', isConfigured: false, projectRef: 'test' },
}));

import { mapProduct, mapStudyLesson, mapTitle } from '../catalogue';

describe('platform_core mapping', () => {
  it('maps content kind/status/assets onto Title', () => {
    const title = mapTitle({
      id: 'c1',
      slug: 'test-film',
      title: 'Test Film',
      kind: 'film',
      status: 'published',
      maturity_rating: '16',
      content_assets: [
        { id: 'a1', kind: 'video', url: 'https://cdn.example.com/film.mp4', status: 'ready' },
        { id: 'a2', kind: 'hls', url: 'https://cdn.example.com/film.m3u8', status: 'ready' },
        { id: 'a3', kind: 'caption', language: 'en', label: 'English', url: 'https://cdn.example.com/en.vtt', status: 'ready' },
      ],
    });
    expect(title?.kind).toBe('movie');
    expect(title?.isPublished).toBe(true);
    expect(title?.streamUrl).toBe('https://cdn.example.com/film.m3u8');
    expect(title?.ageRating).toBe('16');
  });

  it('ignores non-ready assets for playback', () => {
    const title = mapTitle({
      id: 'c2',
      title: 'Processing',
      kind: 'series',
      status: 'published',
      content_assets: [{ id: 'a9', kind: 'video', url: 'https://x/y.mp4', status: 'processing' }],
    });
    expect(title?.streamUrl).toBeUndefined();
  });

  it('maps marketplace products with stock_count and seller logo', () => {
    const product = mapProduct({
      id: 'p1',
      title: 'Craft Basket',
      price_cents: 2500,
      currency: 'USD',
      stock_count: 7,
      status: 'active',
      image_url: 'https://cdn.example.com/b.jpg',
      seller: { id: 's1', display_name: 'Harare Crafts', logo_url: 'https://cdn.example.com/s.png', is_verified: true },
    });
    expect(product?.priceCents).toBe(2500);
    expect(product?.stockQuantity).toBe(7);
    expect(product?.isPublished).toBe(true);
    expect(product?.images).toEqual(['https://cdn.example.com/b.jpg']);
    expect(product?.seller?.avatarUrl).toBe('https://cdn.example.com/s.png');
  });

  it('maps educational lessons with attached mobile subject slug', () => {
    const lesson = mapStudyLesson({
      id: 'l1',
      title: 'Algebra Basics',
      curriculum: 'zimsec',
      subject: 'Mathematics',
      topic: 'Linear Equations',
      duration_seconds: 600,
      _subjectId: 'zimsec-o-maths',
      resources: [{ title: 'Notes PDF', kind: 'pdf', url: 'https://cdn.example.com/n.pdf' }],
    });
    expect(lesson?.subjectId).toBe('zimsec-o-maths');
    expect(lesson?.topicId).toBe('linear-equations');
    expect(lesson?.resources[0]).toMatchObject({ lessonId: 'l1', kind: 'pdf' });
  });
});
