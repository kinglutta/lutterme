/** Whole-word keyword matching so short terms like "AI" do not match "again".
 *
 * Word boundaries are only applied where the keyword actually starts or ends
 * with a word character. This keeps terms such as "5.5%" or "C++" matchable
 * while still preventing substring matches for plain words.
 */

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isWordChar = (char: string): boolean => /[A-Za-z0-9_]/.test(char);

export const matchesKeywords = (text: string, words: string[]): boolean => {
  const lower = text.toLowerCase();
  return words.some(word => {
    const normalized = word.toLowerCase();
    if (!normalized) return false;

    const escaped = escapeRegex(normalized);
    const leading = isWordChar(normalized[0]) ? '\\b' : '';
    const trailing = isWordChar(normalized[normalized.length - 1]) ? '\\b' : '';
    return new RegExp(`${leading}${escaped}${trailing}`).test(lower);
  });
};
