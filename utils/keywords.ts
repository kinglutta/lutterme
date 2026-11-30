/** Whole-word keyword matching so short terms like "AI" do not match "again". */
const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const matchesKeywords = (text: string, words: string[]): boolean => {
  const lower = text.toLowerCase();
  return words.some(word =>
    new RegExp(`\\b${escapeRegex(word.toLowerCase())}\\b`).test(lower)
  );
};
