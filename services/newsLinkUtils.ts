/** Helpers for syndicated news links that pass through search-engine redirects. */

export const originalArticleUrl = (link: string): string => {
  if (!link) return link;
  try {
    const url = new URL(link);
    const forwarded = url.searchParams.get('url');
    if (forwarded && /^https?:\/\//.test(forwarded)) return forwarded;
    return link;
  } catch {
    return link;
  }
};

const outletNames: Record<string, string> = {
  'myjoyonline.com': 'MyJoyOnline',
  'ghanabusinessnews.com': 'Ghana Business News',
  'graphic.com.gh': 'Graphic Online',
  'citinewsroom.com': 'CitiNewsroom.com',
  'ghanaweb.com': 'GhanaWeb',
  'adomonline.com': 'Adomonline',
  'onuaonline.com': 'OnuaOnline',
  '3news.com': '3News',
  'starrfm.com.gh': 'Starr FM',
  'gbcghanaonline.com': 'GBC Ghana Online',
  'ghanaiantimes.com.gh': 'Ghanaian Times',
  'thechronicle.com.gh': 'The Ghanaian Chronicle',
  'dailyguidenetwork.com': 'DailyGuide Network',
  'theheraldghana.com': 'The Herald',
  'norvanreports.com': 'NORVAN Reports',
  'thefourthestate.net': 'The Fourth Estate',
  'pulse.com.gh': 'Pulse Ghana',
  'modernghana.com': 'Modern Ghana',
  'ghanasummary.com': 'GhanaSummary',
  'jbklutse.com': 'JBKlutse',
  'ghanasoccernet.com': 'GhanaSoccernet',
  'enewsghana.com': 'EnewsGhana',
  'ghananewsprime.com': 'Ghana News Prime',
  'successafrica.info': 'Success Africa',
  'mynewsghana.net': 'My News Ghana',
  'goldstreetbusiness.com': 'Goldstreet Business',
  'mfidie.com': 'Mfidie.com',
};

export const sourceFromArticleUrl = (link: string, fallback = 'Bing News'): string => {
  try {
    const host = new URL(link).hostname.replace(/^www\./, '');
    return outletNames[host] || host.split('.')[0].replace(/(^|\s)\S/g, char => char.toUpperCase());
  } catch {
    return fallback;
  }
};
