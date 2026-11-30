import React from 'react';
import { ROADMAP_DATA } from '../constants';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

const Roadmap: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-black text-ghana-black dark:text-white mb-4">Project Roadmap</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">The strategic phased rollout plan for LUTTERME.</p>
        </div>

        <div className="relative border-l-4 border-gray-200 ml-4 md:ml-0 md:pl-0 md:border-l-0">
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-1 bg-gray-200 -translate-x-1/2"></div>
          
          {ROADMAP_DATA.map((item, index) => {
             const isEven = index % 2 === 0;
             return (
               <div key={index} className={`relative mb-12 md:flex ${isEven ? 'md:flex-row-reverse' : ''} items-center`}>
                 
                 {/* Timeline Node */}
                 <div className="absolute -left-[21px] md:left-1/2 md:-translate-x-1/2 bg-white p-1 z-10">
                    {item.status === 'completed' ? (
                        <CheckCircle2 className="w-8 h-8 text-ghana-green fill-green-100" />
                    ) : item.status === 'in-progress' ? (
                        <Clock className="w-8 h-8 text-ghana-yellow fill-yellow-100 animate-pulse" />
                    ) : (
                        <Circle className="w-8 h-8 text-gray-300" />
                    )}
                 </div>

                 {/* Content Spacer */}
                 <div className="hidden md:block w-1/2"></div>

                 {/* Card */}
                 <div className={`ml-8 md:ml-0 w-full md:w-1/2 ${isEven ? 'md:pr-12' : 'md:pl-12'}`}>
                    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow relative">
                        <span className={`absolute top-4 right-4 text-xs font-bold px-2 py-1 rounded uppercase 
                            ${item.status === 'completed' ? 'bg-green-100 text-green-700' : 
                              item.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-600'}`}>
                            {item.status}
                        </span>
                        <h3 className="text-ghana-red font-bold text-sm tracking-widest uppercase mb-1">{item.phase} - {item.timeline}</h3>
                        <h2 className="text-2xl font-bold mb-3">{item.title}</h2>
                        <p className="text-gray-600">{item.description}</p>
                    </div>
                 </div>
               </div>
             )
          })}
        </div>
      </div>
    </div>
  );
};

export default Roadmap;
