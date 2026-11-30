import { Article, Category } from './types'

// Editorial samples kept as drafts only: they are not shown as published news.
// IDs are prefixed so they cannot collide with the Ghana-focused articles in constants.ts.
export const SEED_ARTICLES: Article[] = [
  {
    id: 'seed-5',
    title: "The End of an Era: The Managerial Exodus at Europe's Giants",
    excerpt: 'Klopp, Xavi, and Tuchel: Why 2024 is the Summer of the Manager',
    content: `Lead: A summer of upheaval reshapes Europe\'s club landscape. Three iconic managers announce exits, triggering a domino effect in coaching moves. Details: Klopp departs Liverpool with a legacy of heavy-metal football; Xavi faces pressure at Barcelona; Tuchel exits Bayern. Outlook: A new generation of coaches takes the stage.`,
    category: Category.Sports,
    author: 'Editorial Desk',
    authorId: 'u-seed-5',
    publishedAt: '23 Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1521416596639-2a3f5c1e8e0d',
    views: 5800,
    trending: true,
    status: 'draft'
  },
  {
    id: 'seed-6',
    title: 'The Mbappé Saga: A Decade in the Making',
    excerpt: 'Kylian Mbappé and Real Madrid edge toward a historic move',
    content: `Lead: Mbappé\'s PSG dream may end as Real Madrid pursues a free transfer. History: Madrid chased Mbappé for years; Financials: no transfer fee, large signing bonus possible. Outlook: A Galácticos return rekindled.`,
    category: Category.Sports,
    author: 'Sports Desk',
    authorId: 'u-seed-6',
    publishedAt: '23 Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1521416591668-66f1f0f7a4ad',
    views: 7600,
    status: 'draft'
  },
  {
    id: 'seed-7',
    title: 'The Premier League Title Race: A Three-Horse Thriller',
    excerpt: "City, Arsenal, Liverpool push England's throne to the limit",
    content: `Lead: A season-long battle among City, Arsenal, and Liverpool. Details: Depth, resilience, and late-season drama. Outlook: A historic finale awaits.`,
    category: Category.Sports,
    author: 'Premier Desk',
    authorId: 'u-seed-7',
    publishedAt: '23 Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1521414777189-6f58a1b0d5e5',
    views: 6400,
    trending: true,
    status: 'draft'
  },
  {
    id: 'seed-8',
    title: 'Euros & Copa América: A Summer of Global Showdowns',
    excerpt: 'Europe and South America serve up a festival of football',
    content: `Lead: Summer 2024 features Euro 2024 (Germany) and Copa América (USA). Details: star players emerge; scheduling tightens. Outlook: Builds to the 2026 World Cup.`,
    category: Category.Sports,
    author: 'International Desk',
    authorId: 'u-seed-8',
    publishedAt: '23 Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1521415295893-7b5bc5f3f8a0',
    views: 8200,
    status: 'draft'
  },
  {
    id: 'seed-9',
    title: 'The Champions League Evolution',
    excerpt: "Swiss model & bigger format redefine Europe's showpiece",
    content: `Lead: A planned overhaul changes group stages to a Swiss model. Details: 36-team format, scheduling, and workload. Outlook: Depth and breadth become critical.`,
    category: Category.Sports,
    author: 'Global Sports',
    authorId: 'u-seed-9',
    publishedAt: '23 Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1521415693168-7f2e2f8f8c59',
    views: 9100,
    status: 'draft'
  },
  {
    id: 'seed-10',
    title: 'The 2024 NFL Draft: The Quarterback Class',
    excerpt: 'Caleb Williams leads a historic QB haul to NFL rosters',
    content: `Lead: The 2024 Draft headlines a QB class with ceiling-high expectations. Details: Williams, Daniels, Maye, and McCarthy among top picks. Outlook: NFC North reshaped by rookies.`,
    category: Category.Sports,
    author: 'NFL Desk',
    authorId: 'u-seed-10',
    publishedAt: '23 Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1495567720989-cebdbdd97913',
    views: 12500,
    status: 'draft'
  },
  {
    id: 'seed-11',
    title: 'The Aaron Rodgers Return & NFL Offseason',
    excerpt: 'Jets bet big on a comeback season with Rodgers',
    content: `Lead: Rodgers targets a return amid a Jets rebuild. Details: OTAs, roster moves, and expectations. Outlook: A high-stakes season for New York.`,
    category: Category.Sports,
    author: 'NFL Insider',
    authorId: 'u-seed-11',
    publishedAt: '23 Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1542744094-0248eaf24dda',
    views: 9800,
    status: 'draft'
  },
  {
    id: 'seed-12',
    title: 'The Business of Football: Contract Standoffs',
    excerpt: 'Top receivers push for market-defining deals',
    content: `Lead: Offseason contract talks redefine earning power in the league. Details: Jefferson, Chase, and the evolving market. Outlook: Long-term effects on salaries across the league.`,
    category: Category.Sports,
    author: 'BizDesk',
    authorId: 'u-seed-12',
    publishedAt: '23 Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1520974735681-3f7b7a8f2b3d',
    views: 7000,
    status: 'draft'
  }
];
