import { Article, Category, RoadmapItem, Comment } from './types';
import { SEED_ARTICLES } from './seed_articles';

export const MOCK_ARTICLES: Article[] = [
  {
    id: '0',
    title: 'LUTTERME: The Digital Revolution Transforming How Ghanaians Consume News',
    excerpt: 'A homegrown platform emerges as Ghana\'s answer to modern media, blending real-time news, community engagement, and AI-powered features.',
    content: `ACCRA - In a country where information travels as fast as the trotro buses through Makola Market, a new digital platform is reshaping how millions of Ghanaians access, share, and engage with news. LUTTERME, launched with a bold vision to become "Ghana's Modern Pulse," has quickly established itself as more than just another news website—it's a comprehensive media ecosystem designed by Ghanaians, for Ghanaians.

## A Platform Built on Ghanaian Values

From its striking interface adorned with the colors of the Ghana flag—red, gold, green, and the black star—LUTTERME makes one thing clear: this is a platform that wears its heritage proudly. The name itself, derived from the local colloquial expression meaning "we will talk," embodies the platform's mission to give voice to every Ghanaian story.

"What we've built is not just a news platform," explains the development team. "It's a digital town square where Ghanaians at home and in the diaspora can come together, share perspectives, and stay connected to the pulse of the nation."

## Real-Time News, Real Ghana Stories

At the heart of LUTTERME lies its live news feed, powered by cutting-edge API integration that pulls stories from trusted sources across Ghana and the world. The platform covers everything from politics and business to sports, entertainment, and technology—ensuring that whether you're interested in the Black Stars' World Cup preparations or the latest Afrobeats releases, you're covered.

The live news feature displays real-time updates with a distinctive "LIVE" badge, allowing readers to stay informed as events unfold. Each article includes source attribution, maintaining journalistic integrity while giving credit to original publishers.

## More Than Just Reading: A Community Platform

Where LUTTERME truly distinguishes itself is in its community features. The platform hosts vibrant forums where users can discuss everything from Ghanaian politics to the eternal debate over who makes the best Jollof rice. With categories spanning Politics, Sports, Entertainment, Tech, Business, and Diaspora connections, there's a space for every conversation.

"We wanted to create something that goes beyond passive consumption," notes the team. "Our community forums allow Ghanaians to engage, debate, and connect. It's the digital equivalent of the conversations that happen at chop bars and spotting centers across the country."

## Empowering Citizen Journalists

In a groundbreaking move for Ghanaian media, LUTTERME introduced a writer application system that allows everyday citizens to become contributors. The platform's "Citizen Reporter" feature enables users to submit stories, while a robust application process lets aspiring writers apply to join the editorial team.

This democratization of content creation means that stories from every corner of Ghana—from the busy streets of Accra to the serene landscapes of the Volta Region—can find their way to a national audience.

## AI-Powered Features for the Modern Reader

LUTTERME integrates Google's Gemini AI to offer smart article summaries, making it easier for busy professionals to quickly grasp the key points of any story. The platform also features text-to-speech capabilities, allowing users to listen to articles while on the go—perfect for commuters navigating Accra's traffic.

## Live Radio and TV Integration

Understanding that Ghanaians have diverse media consumption habits, LUTTERME includes a dedicated Live Media section. Users can stream popular radio stations like Peace FM, Joy FM, and Citi FM directly from the platform, along with embedded TV channels. It's a one-stop destination for all media needs.

## A Roadmap for the Future

The platform's strategic roadmap is complete across its first nine delivery phases, including Phase 9 — Production Native Apps & Backend. Phase 10 — Production Growth & Native Store Launch — is in progress: the platform hardening, SEO, PWA and native release pipeline are delivered, while store submission awaits external signing credentials. Delivery continues behind the local demo workspaces while the public roadmap reflects the current shipped scope.

## Commitment to Accessibility

With dark mode support, responsive design that works on any device, and a commitment to fast loading times even on slower connections, LUTTERME is built to be accessible to all Ghanaians, regardless of their device or internet speed.

## Join the Revolution

As Ghana continues its march into the digital age, platforms like LUTTERME represent the future of African media—locally rooted, globally connected, and unapologetically Ghanaian. Whether you're a news junkie, a community enthusiast, or someone looking to share your voice with the world, LUTTERME offers a seat at the table.

The platform is now live and free to use. Simply visit the website, create an account, and become part of Ghana's digital conversation. Because at LUTTERME, every Ghanaian has a story worth telling.

*For more information, visit lutterme.com and follow them on social media for the latest updates.*`,
    category: Category.Tech,
    author: 'Nana Kwame Asante',
    authorId: 'u-editor',
    publishedAt: '23 Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=400&fit=crop',
    views: 25840,
    trending: true,
    status: 'published'
  },
  {
    id: '1',
    title: 'Black Stars Technical Team Strengthened for 2026 World Cup',
    excerpt: 'GFA appoints five new coaches including Kim Lars Björkegren as assistant coaches ahead of USA-Canada-Mexico tournament.',
    content: 'ACCRA - The Ghana Football Association has bolstered the Black Stars technical team with five new appointments ahead of the 2026 FIFA World Cup. French coach Alain Ravera and Black Queens manager Kim Lars Bjorkegren have been appointed as assistant coaches. Spanish tactician Jose Daniel Martinez Alfonso joins to oversee scouting and match analysis.\n\nFormer GFA Vice President George Afriyie praised the decision: "A 20-man technical team for the Black Stars makes sense. We have delayed this modernisation for too long."\n\nGhana has been drawn in Group L alongside Panama, England, and Croatia. The Black Stars will open their campaign against Panama on June 17, face England on June 23, and close the group stage against Croatia on June 27.',
    category: Category.Sports,
    author: 'Samuel Ekow Amoasi',
    authorId: 'u-1',
    publishedAt: '23 Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop',
    views: 15420,
    trending: true,
    status: 'published'
  },
  {
    id: '2',
    title: 'Government Allocates GH¢150 Million for Black Stars World Cup Preparations',
    excerpt: 'Parliament\'s Sports Committee Chairman Ernest Norgbey confirms budget allocation for national team.',
    content: 'ACCRA - The Government of Ghana has allocated GH¢150 million for the Black Stars preparations ahead of the 2026 FIFA World Cup. Ernest Norgbey, Chairman of Parliament\'s Select Committee on Sports, made the announcement during a press briefing.\n\nThe funding will cover training camps, friendly matches, and logistical support for the team. The Black Stars are scheduled to regroup in March for international friendly games against Austria and Germany as part of their preparations.\n\nThis comes as Ghana aims to make a strong impact at the tournament co-hosted by USA, Canada, and Mexico following consecutive group-stage exits at previous World Cups.',
    category: Category.Sports,
    author: 'Yaw Boateng',
    authorId: 'u-2',
    publishedAt: '21 Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=800&h=400&fit=crop',
    views: 8900,
    trending: true,
    status: 'published'
  },
  {
    id: '3',
    title: 'Ghanaian Startup Papermap.ai Builds AI That Speaks Pidgin, Twi, and French',
    excerpt: 'Accra-based tech company creates no-code business intelligence platform for African businesses.',
    content: 'ACCRA - Papermap.ai, a Ghanaian startup founded in July 2025, is building an AI-powered no-code business intelligence platform that understands Pidgin, Twi, and French. Co-founded by Simeone Nortey, the platform aims to bridge the gap between data analysts and business users.\n\n"Engineers want to spend their time writing code, while everyone else just wants clear answers from data," said Nortey. The startup operates across Africa, helping businesses access insights without complex queries or expensive tools.\n\nThe platform has gained attention as one of the innovative tech solutions emerging from Ghana\'s growing startup ecosystem, which now ranks #88 globally and #4 in Western Africa.',
    category: Category.Tech,
    author: 'Frank Eleanya',
    authorId: 'u-3',
    publishedAt: '29 Jan 2026',
    imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=400&fit=crop',
    views: 6750,
    trending: true,
    status: 'published'
  },
  {
    id: '4',
    title: 'Ghanaians Embrace Cultural Outfits After President Mocked',
    excerpt: 'More Ghanaians wearing traditional attire in solidarity following criticism of presidential fashion.',
    content: 'A cultural movement has emerged across Ghana as citizens increasingly wear traditional outfits following mockery directed at the President\'s choice of cultural attire. Social media has been flooded with images of Ghanaians proudly displaying their Kente, Fugu, and other traditional garments.\n\nThe trend has sparked conversations about cultural pride and the importance of embracing Ghanaian identity. Fashion designers report increased demand for traditional wear as the movement gains momentum nationwide.',
    category: Category.Lifestyle,
    author: 'Akua Asante',
    authorId: 'u-4',
    publishedAt: '23 Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1590766940554-63412bd56f68?w=800&h=400&fit=crop',
    views: 4200,
    trending: true,
    status: 'published'
  },
  {
    id: '5',
    title: 'US Judge Slashes $18M Award Against Kennedy Agyapong to $500',
    excerpt: 'Legal victory for Ghanaian politician as court dramatically reduces judgment in defamation case.',
    content: 'A United States judge has dramatically reduced an $18 million judgment against Ghanaian politician Kennedy Agyapong to just $500. The case involved a defamation suit that had initially resulted in one of the largest awards of its kind.\n\nLegal experts describe the ruling as significant, with implications for similar cases involving public figures. The Minority has demanded sanctions related to a separate dollar gift scandal involving government officials.',
    category: Category.News,
    author: 'Kofi Annan Jr.',
    authorId: 'u-5',
    publishedAt: '23 Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&h=400&fit=crop',
    views: 12300,
    trending: false,
    status: 'published'
  },
  {
    id: '6',
    title: 'Cedi Surge May Hurt Exports, Warns Economics Professor',
    excerpt: 'Prof. Baah-Boateng cautions that strengthening currency could impact Ghana\'s export competitiveness.',
    content: 'ACCRA - Professor Baah-Boateng has warned that the recent surge in the Ghana Cedi could hurt exports and threaten economic growth. The economist urged caution amid celebrations of the currency\'s improved performance against major trading currencies.\n\n"While a strong currency benefits importers, it can make our exports less competitive in international markets," the professor explained. The warning comes as traders in Makola Market express cautious optimism about the currency\'s performance.',
    category: Category.Business,
    author: 'Ernest Koranteng',
    authorId: 'u-6',
    publishedAt: '23 Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1617791160505-6f00504e3519?w=800&h=400&fit=crop',
    views: 3100,
    trending: false,
    status: 'published'
  },
  {
    id: '7',
    title: 'Ghana Music Uncovers Artists to Watch in 2026',
    excerpt: 'New talents emerging in the Afrobeats scene ready to take the global stage.',
    content: 'The Ghanaian music scene continues to produce world-class talent as Afrobeats dominates global charts. Ghana Music has released its annual list of artists to watch, featuring emerging talents blending traditional Highlife with modern Afrobeats and Amapiano sounds.\n\nArtists like Kuami Eugene, King Promise, and new rising stars are putting Ghana on the global music map. The Afrobeats genre continues to grow, with Ghanaian artists collaborating with international stars and headlining major festivals worldwide.',
    category: Category.Entertainment,
    author: 'Nana Kojo Mula',
    authorId: 'u-7',
    publishedAt: '23 Jan 2026',
    imageUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=400&fit=crop',
    views: 7800,
    trending: false,
    status: 'published'
  },
  {
    id: '8',
    title: 'Galamsey Fight: Minister Calls for Real-Time Water Monitoring',
    excerpt: 'Regional Minister urges technology-driven solutions to combat illegal mining.',
    content: 'ACCRA - A Regional Minister has called for real-time monitoring of water bodies as part of the ongoing fight against illegal mining (galamsey). The initiative aims to use technology to track and prevent water pollution caused by mining activities.\n\nThe call comes as the government intensifies efforts to protect Ghana\'s water resources from the devastating effects of illegal mining. Environmental experts have welcomed the proposal, noting that technology could be a game-changer in enforcement.',
    category: Category.News,
    author: 'Ama Serwah',
    authorId: 'u-8',
    publishedAt: '12 Jan 2026',
    imageUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&h=400&fit=crop',
    views: 2400,
    trending: false,
    status: 'published'
  },
  {
    id: '9',
    title: 'Ghana Startup Ecosystem Ranks 4th in West Africa',
    excerpt: 'Country hosts over 4,895 startups with $4.85B in total funding raised.',
    content: 'ACCRA - Ghana\'s startup ecosystem continues to thrive, ranking #88 globally and #4 in Western Africa according to recent data. The country hosts over 4,895 startups across various sectors, with 459 funded companies collectively raising $4.85 billion.\n\nTop companies include mPharma, Zeepay, and Farmerline, operating in health tech, fintech, and agritech respectively. The ecosystem has seen 40 acquisitions and 19 IPOs, while 108 companies were founded by women.\n\nIn the last five years, 1,068 new companies have been founded, demonstrating Ghana\'s position as a leading tech hub in Africa.',
    category: Category.Tech,
    author: 'Tech Reporter',
    authorId: 'u-9',
    publishedAt: '29 Jan 2026',
    imageUrl: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&h=400&fit=crop',
    views: 5600,
    trending: false,
    status: 'published'
  },
  {
    id: '10',
    title: 'Fortified Rice Initiative Transforms School Feeding Program',
    excerpt: 'Program improves nutrition for thousands of Ghanaian school children.',
    content: 'The Fortified Rice Initiative is transforming livelihoods and the National School Feeding Program across Ghana. The program provides nutritionally enhanced rice to schools, improving the health and educational outcomes of thousands of children.\n\nBeneficiary communities report improved school attendance and better academic performance among students. The initiative represents a successful partnership between government, development partners, and local farmers.',
    category: Category.Lifestyle,
    author: 'Health Desk',
    authorId: 'u-10',
    publishedAt: '12 Jan 2026',
    imageUrl: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&h=400&fit=crop',
    views: 1800,
    trending: false,
    status: 'published'
  },
  ...SEED_ARTICLES
];

export const MOCK_COMMENTS: Comment[] = [
  {
    id: '1',
    user: 'Kofi Owusu',
    text: 'Great initiative by the parliament. Hope the implementation is transparent.',
    timestamp: '2 hours ago',
    likes: 12
  },
  {
    id: '2',
    user: 'Ama Serwaa',
    text: 'We need more details on how startups can apply for these funds. Is there a website?',
    timestamp: '1 hour ago',
    likes: 8
  },
  {
    id: '3',
    user: 'Yaw B.',
    text: 'Finally! The tech sector in Ghana is booming. Tamale is the next hub!',
    timestamp: '30 mins ago',
    likes: 5
  }
];

export const ROADMAP_DATA: RoadmapItem[] = [
  {
    phase: 'Phase 1',
    title: 'Launch & Core News Reading',
    description: 'Ghana-first news platform launched with a complete reading experience: World, News, Sports, Business, Entertainment, Lifestyle and Technology coverage, breaking coverage, rich in-app article reader, responsive design and animated artwork.',
    timeline: 'Q1 2024',
    status: 'completed',
    shipped: 'Q1 2024',
    highlights: [
      'Core news coverage includes the World desk alongside Ghana desks.',
      'Breaking ticker, featured story and full in-app reader.',
      'Source crediting and publisher briefs keep original reporting transparent.',
    ],
  },
  {
    phase: 'Phase 2',
    title: 'Community & Engagement',
    description: 'Built the local demo engagement layer: reader roles, profiles, comments, bookmarks, citizen submissions and writer application/review workflow.',
    timeline: 'Q2 2024',
    status: 'completed',
    shipped: 'Q2 2024',
    highlights: [
      'Admin, writer and reader demo roles with route-level guards.',
      'Comments, bookmarks and profile activity.',
      'Citizen submissions remain pending; writers apply and admins review.',
    ],
  },
  {
    phase: 'Phase 3',
    title: 'Multimedia Hub',
    description: 'Delivered live radio and TV plus in-app AI audio briefs for readers, with saved stations and channels.',
    timeline: 'Q3 2024',
    status: 'completed',
    shipped: 'Q3 2024',
    highlights: [
      'Live radio playback through Radio Browser with saved favourites.',
      'Official YouTube and community TV streams with HLS support.',
      'AI Smart Brief and article text-to-speech inside the reader.',
    ],
  },
  {
    phase: 'Phase 4',
    title: 'AI & Smart Reading',
    description: 'Delivered optional Gemini summaries with local fallback, Smart Briefs, text-to-speech, dark mode and related-story discovery.',
    timeline: 'Q4 2024',
    status: 'completed',
    shipped: 'Q4 2024',
    highlights: [
      'Optional Gemini integration with local extractive fallback.',
      'Reader-facing Smart Brief and Listen aloud controls.',
      'Dark mode plus related-story reader context.',
    ],
  },
  {
    phase: 'Phase 5',
    title: 'Community Forums',
    description: 'Delivered local community discussions with categories, topics, replies, likes, views, moderator controls and author badges.',
    timeline: 'Q1 2026',
    status: 'completed',
    shipped: 'Q1 2026',
    highlights: [
      'Topic and reply creation, likes and engagement tracking.',
      'Admin pin and lock moderation controls.',
      'Author badge recognition in forum surfaces.',
    ],
  },
  {
    phase: 'Phase 6',
    title: 'Mobile Access & Offline Reading',
    description: 'Delivered mobile-ready reading experience, installable web-app foundations, saved stories and responsive readers for mobile access.',
    timeline: 'Q2 2026',
    status: 'completed',
    shipped: 'Q2 2026',
    highlights: [
      'Responsive mobile layout and touch-friendly reader controls.',
      'Installable web-app metadata and offline-friendly shell foundations.',
      'Saved stories and readers available from mobile layouts.',
    ],
  },
  {
    phase: 'Phase 7',
    title: 'Advertising & Support Monetization',
    description: 'Delivered local advertiser support, sponsorship capture and reader support flows inside the app demo.',
    timeline: 'Q3 2026',
    status: 'completed',
    shipped: 'Q3 2026',
    highlights: [
      'Internal advertiser contact and support topic routing.',
      'Newsletter capture and local support inbox.',
      'Sponsor messaging without leaving the app.',
    ],
  },
  {
    phase: 'Phase 8',
    title: 'Personalization & Reading Signals',
    description: 'Delivered local reading history, favourite categories, personalized For You coverage and reader-driven recommendations.',
    timeline: 'Q4 2026',
    status: 'completed',
    shipped: 'Q4 2026',
    highlights: [
      'Reading history and favourite-category signals.',
      'Personalized For You feed and related-story recommendations.',
      'Saved content plus smart reader preferences.',
    ],
  },
  {
    phase: 'Phase 9',
    title: 'Production Native Apps & Backend',
    description: 'Delivered native app shells, production backend services, push delivery, offline writes and reader analytics while preserving credited, no-exit reading.',
    timeline: 'Q1 2027',
    status: 'completed',
    shipped: 'Q1 2027',
    highlights: [
      'Capacitor native shell scaffolding with iOS and Android platform projects.',
      'Native runtime detection and responsive web-shell foundation for app store wrappers.',
      'Backend API client with VITE_-based base URL and local demo fallback.',
      'Push notification service with VAPID key support and graceful degradation.',
      'Offline backend write queue with flush recovery.',
      'Reader event tracking to the backend.',
      'Native iOS and Android shells around the responsive web reader.',
      'Production authentication, articles, comments, forums and media storage.',
      'Push notifications, offline sync and reader analytics.',
    ],
  },
  {
    phase: 'Phase 10',
    title: 'Production Growth & Native Store Launch',
    description: 'In progress: production hardening, SEO, PWA assets and native release automation are shipped; final iOS and Android store submissions await external signing credentials.',
    timeline: 'Q3 2027',
    status: 'in-progress',
    highlights: [
      'Native iOS and Android store submissions and release pipelines.',
      'Store launch metadata prepared for iOS and Android submissions.',
      'Android release build pipeline delivered via GitHub Actions for the Capacitor Android shell.',
      'Native release signing config prepared (env-var based keystore, GitHub Actions secret wiring) and store submission documentation delivered.',
      'Backend API client with VITE_-based base URL and local demo fallback.',
      'Backend health check and admin dashboard operations status.',
      'Push notification service with VAPID key support and graceful degradation.',
      'Offline backend write queue with flush recovery.',
      'Reader event tracking to the backend.',
      'Backend operations hardening and migration completion delivered: health check, bounded request timeout, offline write auto-flush and unified admin ops status.',
      'Paid subscription and advertising operations delivered: reader tiers (Free/Supporter/Premium), ad impression tracking, sponsor campaigns and admin ops panel.',
      'Publisher onboarding, licensing partnerships and growth analytics delivered: publisher application/review workflow, source licence registry and reader-growth event tracking.',
      'Production hardening delivered: strict TypeScript, ESLint/Prettier, a Vitest suite and CI quality gates (typecheck, lint, test, build).',
      'Compiled local Tailwind build, hardened service worker, PNG social/PWA icons and per-page SEO with structured data across the public site.',
      'Node 24 toolchain, production dependency advisory remediation and a resilient Android CI build with a debug fallback until signing secrets are configured.',
      'Editorial standards page published covering source credit, corrections, human review and AI transparency.',
      'International localization and accessibility rollout.',
    ],
  },
];

export interface CuratedRadioStation {
  id: string;
  name: string;
  city: string;
  category: string;
  language: string;
  logo: string;
  radioBrowserName: string;
}

export interface CuratedTVStation {
  id: string;
  name: string;
  city: string;
  category: string;
  language: string;
  logo: string;
  youtubeChannelId?: string;
  youtubeSearchQuery: string;
  officialSite?: string;
  isFeatured?: boolean;
}

const mediaAvatar = (name: string, color: string) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${color}&color=fff&bold=true&size=128`;

// Names are matched against the live Radio Browser directory. No stream URLs are invented here.
export const CURATED_GHANA_RADIO: CuratedRadioStation[] = [
  { id: 'gh-radio-001', name: 'Joy FM', city: 'Accra', category: 'news/talk', language: 'english/twi', logo: mediaAvatar('Joy FM', 'CE1126'), radioBrowserName: 'Joy FM' },
  { id: 'gh-radio-002', name: 'Peace FM', city: 'Accra', category: 'news/talk', language: 'twi', logo: mediaAvatar('Peace FM', '006B3F'), radioBrowserName: 'Peace FM' },
  { id: 'gh-radio-003', name: 'Citi FM', city: 'Accra', category: 'news/talk', language: 'english', logo: mediaAvatar('Citi FM', '1B4F72'), radioBrowserName: 'Citi FM' },
  { id: 'gh-radio-004', name: 'Asempa FM', city: 'Accra', category: 'news/talk', language: 'twi', logo: mediaAvatar('Asempa FM', 'CE1126'), radioBrowserName: 'Asempa FM' },
  { id: 'gh-radio-005', name: 'Adom FM', city: 'Accra', category: 'news/talk/music', language: 'twi', logo: mediaAvatar('Adom FM', 'CE1126'), radioBrowserName: 'Adom FM' },
  { id: 'gh-radio-006', name: 'Starr FM', city: 'Accra', category: 'news/talk', language: 'english', logo: mediaAvatar('Starr FM', 'FCD116'), radioBrowserName: 'Starr FM' },
  { id: 'gh-radio-007', name: 'Oman FM', city: 'Accra', category: 'news/music', language: 'twi', logo: mediaAvatar('Oman FM', '006B3F'), radioBrowserName: 'Oman FM' },
  { id: 'gh-radio-008', name: 'Class FM', city: 'Accra', category: 'talk/news', language: 'english', logo: mediaAvatar('Class FM', 'CE1126'), radioBrowserName: 'Class FM' },
  { id: 'gh-radio-009', name: 'Happy FM', city: 'Accra', category: 'music/entertainment', language: 'english/twi', logo: mediaAvatar('Happy FM', 'FCD116'), radioBrowserName: 'Happy FM' },
  { id: 'gh-radio-010', name: 'Luv FM', city: 'Kumasi', category: 'music/talk', language: 'twi', logo: mediaAvatar('Luv FM', 'CE1126'), radioBrowserName: 'Luv FM' },
  { id: 'gh-radio-011', name: 'Kessben FM', city: 'Kumasi', category: 'music/talk', language: 'twi/english', logo: mediaAvatar('Kessben FM', '006B3F'), radioBrowserName: 'Kessben FM' },
  { id: 'gh-radio-012', name: 'Hitz FM', city: 'Accra', category: 'music/entertainment', language: 'english', logo: mediaAvatar('Hitz FM', 'CE1126'), radioBrowserName: 'Hitz FM' },
  { id: 'gh-radio-013', name: 'Nhyira FM', city: 'Kumasi', category: 'news/talk', language: 'twi', logo: mediaAvatar('Nhyira FM', 'FCD116'), radioBrowserName: 'Nhyira FM' },
  { id: 'gh-radio-014', name: 'Onua FM', city: 'Accra', category: 'news/talk', language: 'twi', logo: mediaAvatar('Onua FM', 'CE1126'), radioBrowserName: 'Onua FM' },
  { id: 'gh-radio-015', name: 'Neat FM', city: 'Accra', category: 'news/talk', language: 'twi', logo: mediaAvatar('Neat FM', '006B3F'), radioBrowserName: 'Neat FM' },
  { id: 'gh-radio-016', name: 'OTEC FM', city: 'Kumasi', category: 'news/talk', language: 'english/twi', logo: mediaAvatar('OTEC FM', 'FCD116'), radioBrowserName: 'OTEC FM' },
  { id: 'gh-radio-017', name: 'Garden City Radio', city: 'Kumasi', category: 'public/news', language: 'english/twi', logo: mediaAvatar('Garden City Radio', '006B3F'), radioBrowserName: 'Garden City Radio' },
  { id: 'gh-radio-018', name: 'URA Radio', city: 'Bolgatanga', category: 'public/news', language: 'english/twi', logo: mediaAvatar('URA Radio', 'CE1126'), radioBrowserName: 'URA Radio' },
  { id: 'gh-radio-019', name: 'Twin City FM', city: 'Sekondi', category: 'public/news', language: 'english', logo: mediaAvatar('Twin City FM', '1B4F72'), radioBrowserName: 'Twin City FM' },
  { id: 'gh-radio-020', name: 'Radio Gold', city: 'Accra', category: 'news/talk', language: 'english/twi', logo: mediaAvatar('Radio Gold', 'FCD116'), radioBrowserName: 'Radio Gold' },
];

// Channel IDs below were verified against the broadcasters' public YouTube pages.
// They are official channels; the embed shows a stream only while that channel is broadcasting.
export const CURATED_GHANA_TV: CuratedTVStation[] = [
  { id: 'gh-tv-001', name: 'JoyNews', city: 'Accra', category: 'news', language: 'english', logo: mediaAvatar('JoyNews', 'CE1126'), youtubeChannelId: 'UChd1DEecCRlxaa0-hvPACCw', youtubeSearchQuery: 'JoyNews Ghana live', officialSite: 'https://www.myjoyonline.com/', isFeatured: true },
  { id: 'gh-tv-002', name: 'TV3 Ghana', city: 'Accra', category: 'news', language: 'english/twi', logo: mediaAvatar('TV3', 'FCD116'), youtubeChannelId: 'UC9VSDs4ZXo3sjOoPkmW2iRQ', youtubeSearchQuery: 'TV3 Ghana live', officialSite: 'https://www.3news.com/', isFeatured: true },
  { id: 'gh-tv-003', name: 'Adom TV', city: 'Accra', category: 'local/entertainment', language: 'twi', logo: mediaAvatar('Adom TV', 'CE1126'), youtubeChannelId: 'UCKlgbbF9wphTKATOWiG5jPQ', youtubeSearchQuery: 'Adom TV Ghana live', officialSite: 'https://www.adomonline.com/', isFeatured: true },
  { id: 'gh-tv-004', name: 'Joy Prime', city: 'Accra', category: 'entertainment', language: 'english', logo: mediaAvatar('Joy Prime', '006B3F'), youtubeChannelId: 'UC9hyY_wWSJnkUKPfrfOP4dQ', youtubeSearchQuery: 'Joy Prime Ghana live', officialSite: 'https://www.multimediaghana.com/', isFeatured: true },
  { id: 'gh-tv-005', name: 'GTV Ghana', city: 'Accra', category: 'public/general', language: 'english/twi', logo: mediaAvatar('GTV', '006B3F'), youtubeChannelId: 'UCm8MfVSyDrrB34TZhU3YVBA', youtubeSearchQuery: 'GTV Ghana live', officialSite: 'https://www.gbcghanaonline.com/', isFeatured: true },
  { id: 'gh-tv-006', name: 'Ghana Broadcasting Corporation', city: 'Accra', category: 'public/news', language: 'english/twi', logo: mediaAvatar('GBC', 'FCD116'), youtubeChannelId: 'UCOoTT8sV0M1st6gVt2cKmGQ', youtubeSearchQuery: 'Ghana Broadcasting Corporation live', officialSite: 'https://www.gbcghanaonline.com/', isFeatured: true },
  { id: 'gh-tv-007', name: 'GHOne TV', city: 'Accra', category: 'news/entertainment', language: 'english', logo: mediaAvatar('GHOne', 'CE1126'), youtubeChannelId: 'UChdrRtYPXEIDLJgo-b_2YIg', youtubeSearchQuery: 'GHOne TV Ghana live', officialSite: 'https://www.ghone.tv/', isFeatured: true },
  { id: 'gh-tv-008', name: 'Metro TV Ghana', city: 'Accra', category: 'news/entertainment', language: 'english', logo: mediaAvatar('Metro TV', '1B4F72'), youtubeChannelId: 'UCxIRHsgOnO7-bLaIfvSr8Mw', youtubeSearchQuery: 'Metro TV Ghana live', officialSite: 'https://metrotvonline.com/', isFeatured: true },
  { id: 'gh-tv-009', name: 'ChannelOne TV', city: 'Accra', category: 'news', language: 'english', logo: mediaAvatar('ChannelOne', 'CE1126'), youtubeChannelId: 'UCUTeE-as508hixQrNVHO7vQ', youtubeSearchQuery: 'ChannelOne TV Ghana live', officialSite: 'https://channelonenewsonline.com/', isFeatured: true },
  { id: 'gh-tv-010', name: 'Onua TV', city: 'Accra', category: 'local/news', language: 'twi', logo: mediaAvatar('Onua TV', 'FCD116'), youtubeChannelId: 'UCTHR7PQdogwvExbFDuKH3kg', youtubeSearchQuery: 'Onua TV Ghana live', officialSite: 'https://onuaonline.com/', isFeatured: true },
  { id: 'gh-tv-011', name: 'UTV Ghana Online', city: 'Accra', category: 'entertainment', language: 'english/twi', logo: mediaAvatar('UTV', 'CE1126'), youtubeChannelId: 'UCA2f1lPcwYpBKA4JBMBHDSQ', youtubeSearchQuery: 'UTV Ghana live', officialSite: 'https://www.peacefmonline.com/', isFeatured: true },
  { id: 'gh-tv-012', name: 'Kessben TV', city: 'Kumasi', category: 'general/local', language: 'twi/english', logo: mediaAvatar('Kessben TV', '006B3F'), youtubeChannelId: 'UCuY5alRypQX4gD1xlFBVzJQ', youtubeSearchQuery: 'Kessben TV Ghana live', officialSite: 'https://kessbenonline.com/', isFeatured: true },
  { id: 'gh-tv-013', name: 'Nhyira TV', city: 'Kumasi', category: 'local/entertainment', language: 'twi', logo: mediaAvatar('Nhyira TV', 'FCD116'), youtubeChannelId: 'UChYlOPlUg1ZPx0CQY-LW2-Q', youtubeSearchQuery: 'Nhyira TV Ghana live', officialSite: 'https://www.multimediaghana.com/' },
  { id: 'gh-tv-014', name: 'GhanaWeb TV', city: 'Accra', category: 'news', language: 'english', logo: mediaAvatar('GhanaWeb TV', '1B4F72'), youtubeChannelId: 'UCsL03z5sLvA0t8sjwDWf_3A', youtubeSearchQuery: 'GhanaWeb TV live', officialSite: 'https://www.ghanaweb.com/' },
  { id: 'gh-tv-015', name: 'CTV Ghana', city: 'Accra', category: 'general', language: 'english/twi', logo: mediaAvatar('CTV', 'CE1126'), youtubeChannelId: 'UCNpy3rnaf-8FTyFjxEQcoDA', youtubeSearchQuery: 'CTV Ghana live' },
  { id: 'gh-tv-016', name: 'ONE GHANA TV', city: 'Accra', category: 'online/news', language: 'english/twi', logo: mediaAvatar('ONE GHANA TV', '006B3F'), youtubeChannelId: 'UC2jZ6apgKLjAH6pz1wNAopw', youtubeSearchQuery: 'ONE GHANA TV live', officialSite: 'https://oneghananews.com/' },
  { id: 'gh-tv-017', name: 'Happy TV', city: 'Accra', category: 'entertainment', language: 'english/twi', logo: mediaAvatar('Happy TV', 'FCD116'), youtubeChannelId: 'UCvj7uM07lZ_5wA3KKyc25yA', youtubeSearchQuery: 'Happy TV Ghana live' },
];
