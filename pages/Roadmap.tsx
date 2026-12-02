import React from 'react';
import { ROADMAP_DATA } from '../constants';
import { CheckCircle2, Circle, Clock } from 'lucide-react';
import { SEOHead, defaultMeta } from '../services/seo';

const Roadmap: React.FC = () => {
  const completedCount = ROADMAP_DATA.filter(item => item.status === 'completed').length;
  const completionPercent = Math.round((completedCount / ROADMAP_DATA.length) * 100);

  const statusStyles: Record<string, string> = {
    completed: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
    'in-progress': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
    planned: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  };

  const statusIcons: Record<string, React.ReactNode> = {
    completed: <CheckCircle2 className="h-8 w-8 text-green-600 fill-green-100" />,
    'in-progress': <Clock className="h-8 w-8 text-yellow-500 fill-yellow-100 animate-pulse" />,
    planned: <Circle className="h-8 w-8 text-gray-300" />,
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <SEOHead
        title="LUTTERME Roadmap | Strategic delivery"
        description="Follow the phased delivery roadmap for LUTTERME, Ghana's modern news and media platform."
        path="/roadmap"
        image={defaultMeta.image}
        type="website"
      />
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-ghana-red/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-ghana-red">
            Strategic delivery
          </span>
          <h1 className="mt-4 text-4xl font-black text-ghana-black dark:text-white mb-4">Project Roadmap</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">The strategic phased rollout plan for LUTTERME.</p>
        </div>

        <div className="mb-14 rounded-2xl border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Overall completion</p>
              <p className="mt-2 text-3xl font-black text-gray-900 dark:text-white">
                {completedCount} of {ROADMAP_DATA.length} phases complete
              </p>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                The upgraded roadmap now reflects delivered reader, community, multimedia, AI, forum, mobile, support and personalization scope.
              </p>
            </div>
            <div className="min-w-[220px]">
              <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-ghana-red via-ghana-yellow to-ghana-green transition-all duration-700"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
              <p className="mt-2 text-right text-sm font-bold text-gray-700 dark:text-gray-300">{completionPercent}% complete</p>
            </div>
          </div>
        </div>

        <div className="relative border-l-4 border-gray-200 ml-4 md:ml-0 md:pl-0 md:border-l-0">
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-1 bg-gray-200 -translate-x-1/2 dark:bg-gray-800"></div>

          {ROADMAP_DATA.map((item, index) => {
            const isEven = index % 2 === 0;
            return (
              <div key={index} className={`relative mb-12 md:flex ${isEven ? 'md:flex-row-reverse' : ''} items-center`}>
                <div className="absolute -left-[21px] md:left-1/2 md:-translate-x-1/2 bg-white p-1 z-10 dark:bg-gray-900">
                  {statusIcons[item.status]}
                </div>

                <div className="hidden md:block w-1/2"></div>

                <div className={`ml-8 md:ml-0 w-full md:w-1/2 ${isEven ? 'md:pr-12' : 'md:pl-12'}`}>
                  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow relative dark:bg-gray-900 dark:border-gray-800">
                    <span className={`absolute top-4 right-4 text-xs font-bold px-2 py-1 rounded uppercase ${statusStyles[item.status]}`}>
                      {item.status}
                    </span>

                    <h3 className="text-ghana-red font-bold text-sm tracking-widest uppercase mb-1">
                      {item.phase} - {item.timeline}
                    </h3>
                    <h2 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">{item.title}</h2>
                    <p className="text-gray-600 dark:text-gray-400">{item.description}</p>

                    {item.highlights && item.highlights.length > 0 && (
                      <ul className="mt-4 space-y-2">
                        {item.highlights.map(highlight => (
                          <li key={highlight} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                            <span>{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {item.shipped && (
                      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Shipped: {item.shipped}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Roadmap;
