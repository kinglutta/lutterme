import React, { useState } from 'react';
import { Users, Radio, Trophy, Bookmark, Mail, Clock, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { writeJSON } from '../utils/storage';

const Footer: React.FC = () => {
  const year = new Date().getFullYear();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    writeJSON('lutterme_newsletter_email', email.trim());
    setSubscribed(true);
  };

  return (
    <footer className="bg-ghana-black text-gray-200 pt-14 pb-8 border-t border-gray-800">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="col-span-1">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-7 h-7 bg-ghana-red rounded-sm relative flex items-center justify-center overflow-hidden group">
                <div className="absolute w-full h-1/3 top-1/3 bg-ghana-yellow"></div>
                <div className="absolute w-full h-1/3 bottom-0 bg-ghana-green"></div>
                <div className="absolute z-10 text-black text-sm font-bold group-hover:rotate-12 transition-transform duration-300">★</div>
              </div>
              <span className="text-xl font-black tracking-tighter text-white">
                LUTTER<span className="text-ghana-red">ME</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 mb-6 leading-relaxed">
              Real-time Ghana news, sports, business, entertainment, and community media — connecting
              the diaspora to the homeland, one story at a time.
            </p>
            <div className="flex space-x-4" aria-label="Explore LUTTERME without leaving the app">
              <Link to="/community" title="Community forums" aria-label="Community forums" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white hover:text-ghana-red transition-colors text-white">
                <Users className="w-4 h-4" />
              </Link>
              <Link to="/live" title="Live radio and TV" aria-label="Live radio and TV" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white hover:text-ghana-red transition-colors text-white">
                <Radio className="w-4 h-4" />
              </Link>
              <Link to="/sports" title="Sports" aria-label="Sports" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white hover:text-ghana-red transition-colors text-white">
                <Trophy className="w-4 h-4" />
              </Link>
              <Link to="/bookmarks" title="Saved stories" aria-label="Saved stories" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white hover:text-ghana-red transition-colors text-white">
                <Bookmark className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Sections */}
          <div>
            <h4 className="text-white font-bold mb-5 uppercase text-xs tracking-widest">Sections</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/" className="text-gray-400 hover:text-white transition-colors">General News</Link></li>
              <li><Link to="/category/sports" className="text-gray-400 hover:text-white transition-colors">Sports</Link></li>
              <li><Link to="/category/entertainment" className="text-gray-400 hover:text-white transition-colors">Entertainment</Link></li>
              <li><Link to="/category/business" className="text-gray-400 hover:text-white transition-colors">Business</Link></li>
              <li><Link to="/category/technology" className="text-gray-400 hover:text-white transition-colors">Technology</Link></li>
              <li><Link to="/category/lifestyle" className="text-gray-400 hover:text-white transition-colors">Lifestyle</Link></li>
              <li><Link to="/community" className="text-gray-400 hover:text-white transition-colors">Community Forums</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-white font-bold mb-5 uppercase text-xs tracking-widest">Company</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/roadmap" className="text-gray-400 hover:text-white transition-colors">Roadmap</Link></li>
              <li><Link to="/about" className="text-gray-400 hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/editorial" className="text-gray-400 hover:text-white transition-colors">Editorial standards</Link></li>
              <li><Link to="/contact?topic=Advertising" className="text-gray-400 hover:text-white transition-colors">Advertise</Link></li>
              <li><Link to="/sources" className="text-gray-400 hover:text-white transition-colors">Sources & credits</Link></li>
              <li><Link to="/newsletter" className="text-gray-400 hover:text-white transition-colors">Newsletter</Link></li>
              <li><Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-gray-400 hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link to="/contact" className="text-gray-400 hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white font-bold mb-4 uppercase text-xs tracking-widest">Newsletter</h4>
            {subscribed ? (
              <div className="rounded-lg border border-ghana-green/40 bg-ghana-green/10 p-4 text-sm text-gray-200">
                <CheckCircle2 className="mb-2 h-5 w-5 text-ghana-green" />
                <p className="font-semibold">You’re on the list.</p>
                <p className="mt-1 text-xs text-gray-400">Saved locally in this demo — no email leaves your browser.</p>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <p className="text-sm text-gray-400">Save your email in LUTTERME to follow the daily digest here in the app.</p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                    placeholder="Enter your email"
                    aria-label="Email address for the LUTTERME digest"
                    className="flex-1 bg-gray-800 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-ghana-yellow text-sm border border-gray-700"
                  />
                  <button type="submit" className="bg-ghana-red text-white px-5 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors whitespace-nowrap">
                    Subscribe
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500 gap-4">
          <p>© {year} LUTTERME Media Group. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" /> <span className="text-gray-300">contact@lutterme.gh</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Clock className="w-3 h-3" /> <span>Accra, Ghana</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
