/**
 * Formats a post date like "January 15, 2026".
 * Uses UTC so frontmatter dates (parsed as UTC midnight) never shift by a day.
 */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
