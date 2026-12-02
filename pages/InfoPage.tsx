import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Sparkles, Database, FileText, Users, Scale } from 'lucide-react';
import { SEOHead, defaultMeta } from '../services/seo';

type InfoVariant = 'about' | 'privacy' | 'terms' | 'sources' | 'editorial';

interface InfoPageProps {
  variant: InfoVariant;
}

const copy: Record<InfoVariant, { title: string; subtitle: string; icon: React.ReactNode }> = {
  about: {
    title: 'About LUTTERME',
    subtitle: "Ghana's modern pulse — news, sport, business, community and live media in one place.",
    icon: <Sparkles className="h-7 w-7" />,
  },
  privacy: {
    title: 'Privacy',
    subtitle: 'This is a browser-based demo. Your data stays in this browser unless you choose to share it.',
    icon: <ShieldCheck className="h-7 w-7" />,
  },
  terms: {
    title: 'Terms of use',
    subtitle: 'How demo accounts, publisher credit and submissions work on LUTTERME.',
    icon: <FileText className="h-7 w-7" />,
  },
  sources: {
    title: 'Sources & credits',
    subtitle: 'Every feed, API and public directory that powers LUTTERME is named here.',
    icon: <Database className="h-7 w-7" />,
  },
  editorial: {
    title: 'Editorial standards',
    subtitle: 'How LUTTERME credits sources, reviews submissions and handles corrections.',
    icon: <Scale className="h-7 w-7" />,
  },
};

const sections: Record<InfoVariant, Array<{ heading: string; body: string }>> = {
  about: [
    {
      heading: 'One place for Ghana and world news',
      body: 'LUTTERME brings Ghana headlines, credited world reports, sports results, business updates, entertainment, community forums, live radio and live TV into a single reading experience. You can read every story, save it, listen to it and join the conversation without leaving the app.',
    },
    {
      heading: 'Publisher AutoWire, with credit',
      body: 'AutoWire scans verified Ghana and world publisher RSS feeds and keyless Bing News discovery queries. Publisher stories publish instantly with the outlet name, a clear “not LUTTERME original reporting” notice and a copyable original-source URL. LUTTERME never claims to have reported them.',
    },
    {
      heading: 'Made for readers first',
      body: 'The in-app reader renders publisher markup safely, swaps broken thumbnails for animated local artwork, offers adjustable text size and read-aloud, and keeps related stories one tap away.',
    },
    {
      heading: 'Demo by design',
      body: 'Accounts, articles, comments, bookmarks and submissions are stored in your browser with localStorage. There is no server and no paid subscription.',
    },
  ],
  privacy: [
    {
      heading: 'Local demo storage',
      body: 'Articles you save, comments you post, forum topics, bookmarks and contact-form messages are written only to this browser’s localStorage. Clearing site data removes them.',
    },
    {
      heading: 'No account passwords sent anywhere',
      body: 'Sign-in is a local demo. The admin password is ADMIN and writer access uses the demo writer email. Do not reuse a real password here.',
    },
    {
      heading: 'External data requests',
      body: 'The app fetches public RSS/Bing headlines through RSS2JSON, station lists from Radio Browser and IPTV-org, weather from Open-Meteo, fixtures from ESPN and rates from exchangerate-api.com. These providers may see ordinary request metadata such as your IP address.',
    },
    {
      heading: 'Optional AI summary',
      body: 'Smart Brief is generated only when you press the button. It summarizes the article currently open in your browser; nothing is uploaded by this demo by default.',
    },
  ],
  terms: [
    {
      heading: 'Publisher syndication',
      body: 'AutoWire stories are credited summaries of third-party reporting. They are labelled “Publisher brief”, name the originating outlet and provide a copyable original-source URL. LUTTERME does not claim ownership of those headlines or images.',
    },
    {
      heading: 'Community conduct',
      body: 'Comments and forum posts are public within this browser demo. Be respectful, avoid personal attacks and do not post information you are not allowed to share.',
    },
    {
      heading: 'Writer submissions',
      body: 'Citizen and writer submissions enter a pending review queue. Only an admin can publish them. Auto-publishing applies solely to external publisher imports.',
    },
    {
      heading: 'No warranty',
      body: 'Live streams, feeds and rates depend on third-party services and can fail or change without notice. LUTTERME is provided as a demo and news-reading prototype.',
    },
  ],
  sources: [
    {
      heading: 'Headlines & publisher feeds',
      body: '22 verified Ghana publisher RSS feeds, 7 world publisher feeds and 11 Bing News discovery queries, retrieved through the free RSS2JSON bridge. Wikipedia Current Events via Wikimedia’s keyless API backs the World desk when a publisher feed is rate-limited. Outlet names remain attached to every imported brief.',
    },
    {
      heading: 'Live media directories',
      body: 'Radio Browser supplies community radio metadata; IPTV-org supplies public Ghana TV streams; official broadcaster YouTube channels are labelled as such. Ghana NCA Q2 2026 register counts are cited in the LIVE page notes.',
    },
    {
      heading: 'Widgets',
      body: 'Weather by Open-Meteo, fixtures and tables by ESPN, exchange rates by exchangerate-api.com. Each widget names the provider inline and opens this page for full credit — without navigating away from LUTTERME.',
    },
    {
      heading: 'Artwork',
      body: 'When a publisher thumbnail is unavailable, LUTTERME generates deterministic animated SVG artwork locally. No photos are invented and no stock image is presented as a real news photograph.',
    },
  ],
  editorial: [
    {
      heading: 'Our editorial mission',
      body: 'LUTTERME Media Group curates Ghana and world news for readers at home and in the diaspora. We aim to be a fast, trustworthy pulse: clear headlines, named sources and a reader that keeps you on the story instead of bouncing you to another site.',
    },
    {
      heading: 'Credit before speed',
      body: 'Every external publisher story names the originating outlet, carries a visible “Publisher brief — not LUTTERME original reporting” label and exposes a copyable link to the original source. We do not present syndicated reporting, headlines or images as our own.',
    },
    {
      heading: 'Corrections and updates',
      body: 'When a credited feed is inaccurate or a headline changes, we update or remove the imported brief as soon as it is verified. Readers can flag an error through the contact page, and every correction request is reviewed by the editorial desk.',
    },
    {
      heading: 'Human review for contributions',
      body: 'Stories submitted by writers and citizens enter a pending review queue. Only an administrator can publish them. Automatic publishing applies solely to external publisher imports that are already credited to their source.',
    },
    {
      heading: 'Automation and AI transparency',
      body: 'Smart Brief summaries are generated only when a reader requests them and are labelled as AI-assisted. Automation is never used to invent quotes, photographs or headlines. Animated category artwork is generated locally and is not presented as documentary imagery.',
    },
    {
      heading: 'Independence and advertising',
      body: 'Commercial enquiries, sponsorships and advertising are handled separately from editorial selection. Where a commercial message appears, it is labelled so readers can distinguish it from credited news reporting.',
    },
  ],
};

const sourceNotes = [
  ['RSS2JSON + Bing News', 'Publisher headlines and discovery'],
  ['Ghana publisher RSS feeds', '22 credited outlets across news, sport, business and technology'],
  ['World publisher RSS feeds', 'BBC World, Al Jazeera, DW, France 24, UN News, Guardian World and The New York Times World'],
  ['Wikimedia REST API', 'Wikipedia Current Events briefs for the World desk'],
  ['Radio Browser', 'Community radio directory metadata'],
  ['IPTV-org', 'Public Ghana TV stream directory'],
  ['Ghana NCA', 'Authorised FM/TV register counts (Q2 2026)'],
  ['Open-Meteo', 'Accra weather and forecast widget'],
  ['ESPN', 'Football fixtures, tables and match metadata'],
  ['exchangerate-api.com', 'Cedi exchange-rate widget'],
  ['Google Gemini', 'Optional on-demand Smart Brief summaries'],
];

const InfoPage: React.FC<InfoPageProps> = ({ variant }) => {
  const meta = copy[variant];

  return (
    <>
      <SEOHead
        title={`${meta.title} | LUTTERME`}
        description={meta.subtitle}
        path={`/${variant}`}
        image={defaultMeta.image}
        type="website"
      />
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-4xl">
        <div className="mb-10 rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-ghana-red/10 text-ghana-red">
            {meta.icon}
          </div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white md:text-4xl">{meta.title}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-gray-600 dark:text-gray-400">{meta.subtitle}</p>
        </div>

        <div className="space-y-5">
          {sections[variant].map(section => (
            <section
              key={section.heading}
              className="rounded-xl border border-gray-100 bg-white p-6 transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
            >
              <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
                <CheckCircle2 className="h-4 w-4 text-ghana-green" /> {section.heading}
              </h2>
              <p className="text-sm leading-7 text-gray-600 dark:text-gray-400">{section.body}</p>
            </section>
          ))}
        </div>

        {variant === 'sources' && (
          <div className="mt-6 overflow-hidden rounded-xl border border-gray-100 bg-white dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center gap-2 border-b border-gray-100 px-6 py-4 dark:border-gray-800">
              <Users className="h-4 w-4 text-ghana-red" />
              <h2 className="font-bold text-gray-900 dark:text-white">Provider index</h2>
            </div>
            <dl className="divide-y divide-gray-100 dark:divide-gray-800">
              {sourceNotes.map(([name, purpose]) => (
                <div key={name} className="grid gap-1 px-6 py-4 sm:grid-cols-[220px_1fr]">
                  <dt className="text-sm font-semibold text-gray-900 dark:text-white">{name}</dt>
                  <dd className="text-sm text-gray-600 dark:text-gray-400">{purpose}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="mt-10 flex flex-wrap justify-center gap-3 text-sm font-semibold">
          <Link to="/" className="rounded-full bg-ghana-red px-5 py-2 text-white hover:bg-red-700">Back to headlines</Link>
          <Link to="/contact" className="rounded-full border border-gray-300 px-5 py-2 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800">Contact LUTTERME</Link>
        </div>
      </div>
      </div>
    </>
  );
};

export default InfoPage;
