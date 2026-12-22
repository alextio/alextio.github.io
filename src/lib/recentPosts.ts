type Dated = { data: { pubDate: Date } };

/** A new array of `posts`, newest `pubDate` first. Does not mutate the input. */
export function newestFirst<T extends Dated>(posts: T[]): T[] {
  return [...posts].sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** The newest `limit` posts, and whether more exist beyond them. */
export function recentPosts<T extends Dated>(posts: T[], limit = 3): { posts: T[]; hasMore: boolean } {
  return { posts: newestFirst(posts).slice(0, limit), hasMore: posts.length > limit };
}
