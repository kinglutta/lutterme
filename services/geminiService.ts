import { matchesKeywords } from '../utils/keywords';

// Gemini is an optional upgrade. Without a key the app uses a local,
// deterministic extractive summary so the feature still works offline.
// The SDK is imported lazily so it never ships to visitors without a key.
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const hasApiKey = !!apiKey && apiKey !== 'PLACEHOLDER_API_KEY';

const plainText = (value: string): string =>
  value
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const sentences = (value: string): string[] =>
  value
    .split(/(?<=[.!?])\s+/)
    .map(sentence => sentence.trim())
    .filter(Boolean);

const localArticleSummary = (content: string): string => {
  const text = plainText(content);
  if (!text) return 'No article text is available to summarise.';

  const picked: string[] = [];
  let words = 0;
  for (const sentence of sentences(text)) {
    const count = sentence.split(/\s+/).length;
    if (words + count > 100 && picked.length > 0) break;
    picked.push(sentence);
    words += count;
    if (picked.length >= 3) break;
  }

  return `Quick read: ${picked.join(' ') || text.slice(0, 300)}`;
};

const localNewsSummary = (headlines: string[]): string => {
  const groups: Array<{ emoji: string; label: string; words: string[] }> = [
    { emoji: '⚽', label: 'Sport', words: ['sport', 'football', 'black stars', 'kotoko', 'hearts', 'afcon', 'world cup'] },
    { emoji: '💰', label: 'Business', words: ['business', 'economy', 'cedi', 'bank', 'market', 'investment'] },
    { emoji: '🚀', label: 'Technology', words: ['tech', 'startup', 'digital', 'ai', 'innovation'] },
    { emoji: '🎬', label: 'Entertainment', words: ['music', 'movie', 'film', 'celebrity', 'artist'] },
  ];
  const sections: string[] = [];

  groups.forEach(group => {
    const matches = headlines.filter(headline => matchesKeywords(headline, group.words));
    if (matches.length === 0) return;
    sections.push(
      `${group.emoji} **${group.label}**\n${matches.slice(0, 2).map(item => `• ${item}`).join('\n')}`
    );
  });

  const covered = sections
    .join('\n')
    .split('\n')
    .filter(line => line.startsWith('•'));
  const general = headlines.filter(headline => !covered.some(line => line.includes(headline)));
  if (general.length > 0) {
    sections.push(
      `📍 **General**\n${general.slice(0, 3).map(item => `• ${item}`).join('\n')}`
    );
  }

  const time = new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Africa/Accra',
    hour: '2-digit',
    minute: '2-digit',
  });
  return `📢 **Top stories right now**\n\n${sections.join('\n\n')}\n\n*LUTTERME brief • ${time}*`;
};

const withGemini = async (prompt: string, fallback: () => string): Promise<string> => {
  if (!hasApiKey) return fallback();
  try {
    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey: apiKey as string });
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
    });
    return response.text?.trim() || fallback();
  } catch (error) {
    console.error('Gemini summary failed; using local summary:', error);
    return fallback();
  }
};

export const generateArticleSummary = async (content: string): Promise<string> => {
  return withGemini(
    `Summarise this news article for a quick read, highlighting key points for a Ghanaian audience. Keep it under 100 words.\n\nArticle: ${content}`,
    () => localArticleSummary(content)
  );
};

export const generateNewsSummary = async (headlines: string[]): Promise<string> => {
  return withGemini(
    `You are a news anchor for a Ghanaian news platform. Summarise these headlines for a Ghanaian audience. Use short sections and keep it under 150 words.\n\nHeadlines:\n${headlines.map((headline, index) => `${index + 1}. ${headline}`).join('\n')}`,
    () => localNewsSummary(headlines)
  );
};

export const isAIConfigured = (): boolean => hasApiKey;
