const WORDS_PER_MINUTE = 200;

/** Estimated reading time in whole minutes (at least 1) for a post body. */
export function readingTime(text: string | undefined): number {
  const words = text?.trim().split(/\s+/).filter(Boolean).length ?? 0;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
