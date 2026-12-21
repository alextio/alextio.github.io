import { describe, expect, it } from 'vitest';
// Contract: recentPosts(posts, limit = 3) -> { posts: newest-first copy sliced to limit, hasMore: posts.length > limit }
import { recentPosts } from './recentPosts';

const post = (id: string, date: string) => ({ id, data: { pubDate: new Date(date) } });

const a = post('a', '2026-01-01');
const b = post('b', '2026-03-01');
const c = post('c', '2026-02-01');
const d = post('d', '2026-05-01');
const e = post('e', '2026-04-01');

const ids = (xs: { id: string }[]) => xs.map((x) => x.id);

describe('recentPosts', () => {
  it('returns posts sorted newest first', () => {
    expect(ids(recentPosts([a, b, c]).posts)).toEqual(['b', 'c', 'a']);
  });

  it('limits to 3 by default and reports hasMore when there are more than 3', () => {
    const r = recentPosts([a, b, c, d, e]);
    expect(ids(r.posts)).toEqual(['d', 'e', 'b']);
    expect(r.hasMore).toBe(true);
  });

  it('hasMore is false with exactly 3 posts', () => {
    const r = recentPosts([a, b, c]);
    expect(r.posts).toHaveLength(3);
    expect(r.hasMore).toBe(false);
  });

  it('hasMore is false with fewer than 3 posts, and returns them all', () => {
    const r = recentPosts([a]);
    expect(ids(r.posts)).toEqual(['a']);
    expect(r.hasMore).toBe(false);
  });

  it('hasMore is true with 4 posts (just over the limit)', () => {
    const r = recentPosts([a, b, c, d]);
    expect(ids(r.posts)).toEqual(['d', 'b', 'c']);
    expect(r.hasMore).toBe(true);
  });

  it('handles an empty list', () => {
    expect(recentPosts([])).toEqual({ posts: [], hasMore: false });
  });

  it('respects a custom limit', () => {
    expect(recentPosts([a, b, c, d, e], 2)).toEqual({ posts: [d, e], hasMore: true });
    expect(recentPosts([a, b], 2)).toEqual({ posts: [b, a], hasMore: false });
    expect(recentPosts([a, b, c], 10)).toEqual({ posts: [b, c, a], hasMore: false });
  });

  it('returns the original post objects (not copies) so callers keep full entries', () => {
    const r = recentPosts([a, b]);
    expect(r.posts[0]).toBe(b);
    expect(r.posts[1]).toBe(a);
  });

  it('does not mutate the input array', () => {
    const input = [a, b, c, d, e];
    const snapshot = [...input];
    const r = recentPosts(input);
    expect(input).toEqual(snapshot);
    expect(ids(input)).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(r.posts).not.toBe(input);
  });

  it('returns a new array even when nothing needs sorting or slicing', () => {
    const input = [b, a];
    const r = recentPosts(input);
    expect(r.posts).toEqual(input);
    expect(r.posts).not.toBe(input);
  });
});
