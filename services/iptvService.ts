import { MediaType } from '../types';

const BASE_URL = 'https://iptv-org.github.io/api';

export interface IPTVChannel {
  id: string;
  name: string;
  alt_names?: string[];
  network?: string;
  owners?: string[];
  country: string;
  categories?: string[];
  is_nsfw: boolean;
  launched?: string;
  closed?: string;
  replaced_by?: string;
  website?: string;
}

export interface IPTVStream {
  channel: string | null;
  feed: string | null;
  title: string;
  url: string;
  referrer?: string;
  user_agent?: string;
  quality?: string;
}

export interface IPTVLogo {
  channel: string;
  feed?: string;
  tags?: string[];
  width?: number;
  height?: number;
  format?: string;
  url: string;
}

export interface IPTVGuide {
  channel: string | null;
  feed: string | null;
  site: string;
  site_id: string;
  site_name: string;
  lang: string;
}

export interface IPTVCategory {
  id: string;
  name: string;
  description: string;
}

export interface IPTVCountry {
  name: string;
  code: string;
  languages: string[];
  flag: string;
}

export interface ChannelWithStream {
  id: string;
  name: string;
  type: MediaType;
  streamUrl: string;
  logoUrl: string;
  category: string;
  country: string;
  quality?: string;
  website?: string;
}

export const fetchChannels = async (): Promise<IPTVChannel[]> => {
  try {
    const response = await fetch(`${BASE_URL}/channels.json`);
    if (!response.ok) throw new Error('Failed to fetch channels');
    return await response.json();
  } catch (error) {
    console.error('Error fetching channels:', error);
    return [];
  }
};

export const fetchStreams = async (): Promise<IPTVStream[]> => {
  try {
    const response = await fetch(`${BASE_URL}/streams.json`);
    if (!response.ok) throw new Error('Failed to fetch streams');
    return await response.json();
  } catch (error) {
    console.error('Error fetching streams:', error);
    return [];
  }
};

export const fetchLogos = async (): Promise<IPTVLogo[]> => {
  try {
    const response = await fetch(`${BASE_URL}/logos.json`);
    if (!response.ok) throw new Error('Failed to fetch logos');
    return await response.json();
  } catch (error) {
    console.error('Error fetching logos:', error);
    return [];
  }
};

export const fetchCountries = async (): Promise<IPTVCountry[]> => {
  try {
    const response = await fetch(`${BASE_URL}/countries.json`);
    if (!response.ok) throw new Error('Failed to fetch countries');
    return await response.json();
  } catch (error) {
    console.error('Error fetching countries:', error);
    return [];
  }
};

export const fetchCategories = async (): Promise<IPTVCategory[]> => {
  try {
    const response = await fetch(`${BASE_URL}/categories.json`);
    if (!response.ok) throw new Error('Failed to fetch categories');
    return await response.json();
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
};

export const fetchGhanaChannels = async (): Promise<ChannelWithStream[]> => {
  try {
    const [channels, streams, logos] = await Promise.all([
      fetchChannels(),
      fetchStreams(),
      fetchLogos()
    ]);

    const ghanaChannels = channels.filter(ch => ch.country === 'GH' && !ch.closed);
    
    const streamMap = new Map<string, IPTVStream>();
    streams.forEach(s => {
      if (s.channel) {
        streamMap.set(s.channel, s);
      }
    });

    const logoMap = new Map<string, string>();
    logos.forEach(l => {
      if (!logoMap.has(l.channel)) {
        logoMap.set(l.channel, l.url);
      }
    });

    const result: ChannelWithStream[] = ghanaChannels
      .filter(ch => streamMap.has(ch.id))
      .map(ch => {
        const stream = streamMap.get(ch.id);
        const logo = logoMap.get(ch.id);
        const category = ch.categories?.[0] || 'general';
        
        return {
          id: ch.id,
          name: ch.name,
          type: 'tv' as MediaType,
          streamUrl: stream?.url || '',
          logoUrl: logo || `https://via.placeholder.com/150?text=${encodeURIComponent(ch.name)}`,
          category: category.charAt(0).toUpperCase() + category.slice(1),
          country: ch.country,
          quality: stream?.quality,
          website: ch.website
        };
      });

    return result;
  } catch (error) {
    console.error('Error fetching Ghana channels:', error);
    return [];
  }
};

export const fetchChannelsByCategory = async (category: string): Promise<ChannelWithStream[]> => {
  try {
    const [channels, streams, logos] = await Promise.all([
      fetchChannels(),
      fetchStreams(),
      fetchLogos()
    ]);

    const filteredChannels = channels.filter(
      ch => ch.categories?.includes(category) && !ch.closed && !ch.is_nsfw
    );

    const streamMap = new Map<string, IPTVStream>();
    streams.forEach(s => {
      if (s.channel) streamMap.set(s.channel, s);
    });

    const logoMap = new Map<string, string>();
    logos.forEach(l => {
      if (!logoMap.has(l.channel)) logoMap.set(l.channel, l.url);
    });

    return filteredChannels
      .filter(ch => streamMap.has(ch.id))
      .slice(0, 20)
      .map(ch => {
        const stream = streamMap.get(ch.id);
        const logo = logoMap.get(ch.id);

        return {
          id: ch.id,
          name: ch.name,
          type: 'tv' as MediaType,
          streamUrl: stream?.url || '',
          logoUrl: logo || `https://via.placeholder.com/150?text=${encodeURIComponent(ch.name)}`,
          category: category.charAt(0).toUpperCase() + category.slice(1),
          country: ch.country,
          quality: stream?.quality,
          website: ch.website
        };
      });
  } catch (error) {
    console.error('Error fetching channels by category:', error);
    return [];
  }
};

export const searchChannels = async (query: string): Promise<ChannelWithStream[]> => {
  try {
    const [channels, streams, logos] = await Promise.all([
      fetchChannels(),
      fetchStreams(),
      fetchLogos()
    ]);

    const lowerQuery = query.toLowerCase();
    const filteredChannels = channels.filter(
      ch => 
        !ch.closed && 
        !ch.is_nsfw &&
        (ch.name.toLowerCase().includes(lowerQuery) ||
         ch.categories?.some(c => c.toLowerCase().includes(lowerQuery)))
    );

    const streamMap = new Map<string, IPTVStream>();
    streams.forEach(s => {
      if (s.channel) streamMap.set(s.channel, s);
    });

    const logoMap = new Map<string, string>();
    logos.forEach(l => {
      if (!logoMap.has(l.channel)) logoMap.set(l.channel, l.url);
    });

    return filteredChannels
      .filter(ch => streamMap.has(ch.id))
      .slice(0, 30)
      .map(ch => {
        const stream = streamMap.get(ch.id);
        const logo = logoMap.get(ch.id);
        const category = ch.categories?.[0] || 'general';

        return {
          id: ch.id,
          name: ch.name,
          type: 'tv' as MediaType,
          streamUrl: stream?.url || '',
          logoUrl: logo || `https://via.placeholder.com/150?text=${encodeURIComponent(ch.name)}`,
          category: category.charAt(0).toUpperCase() + category.slice(1),
          country: ch.country,
          quality: stream?.quality,
          website: ch.website
        };
      });
  } catch (error) {
    console.error('Error searching channels:', error);
    return [];
  }
};
