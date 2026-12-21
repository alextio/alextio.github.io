import { describe, expect, it } from 'vitest';
// Contract: readingTime(text) -> Math.max(1, Math.ceil(words / 200)), words = whitespace-separated tokens.
import { readingTime } from './readingTime';

const words = (n: number, sep = ' ') => Array.from({ length: n }, (_, i) => `w${i}`).join(sep);

describe('readingTime', () => {
  it('returns 1 for undefined', () => {
    expect(readingTime(undefined)).toBe(1);
  });

  it('returns 1 for an empty or whitespace-only string', () => {
    expect(readingTime('')).toBe(1);
    expect(readingTime('   \n\t  ')).toBe(1);
  });

  it('returns at least 1 for very short text', () => {
    expect(readingTime('hello')).toBe(1);
    expect(readingTime(words(10))).toBe(1);
  });

  it('rounds up at 200 words per minute', () => {
    expect(readingTime(words(200))).toBe(1);
    expect(readingTime(words(201))).toBe(2);
    expect(readingTime(words(400))).toBe(2);
    expect(readingTime(words(401))).toBe(3);
    expect(readingTime(words(1000))).toBe(5);
  });

  it('counts tokens separated by any whitespace (newlines, tabs, runs of spaces)', () => {
    expect(readingTime(words(201, '\n'))).toBe(2);
    expect(readingTime(words(201, ' \t\n  '))).toBe(2);
  });

  it('ignores leading and trailing whitespace', () => {
    expect(readingTime(`\n\n   ${words(200)}   \n`)).toBe(1);
  });

  it('counts markdown punctuation tokens as words', () => {
    // "##" and "-" are whitespace-separated tokens, so 199 + 2 = 201 words.
    expect(readingTime(`## ${words(199)} -`)).toBe(2);
  });
});
