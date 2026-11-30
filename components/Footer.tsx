import React from 'react';
import { Facebook, Twitter, Instagram, Youtube, Mail, MapPin, Clock, Link as LinkIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  const year = new Date().getFullYear();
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
            <div className="flex space-x-4">
              <a href="https://facebook.com/lutterme" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white hover:text-ghana-red transition-colors text-white">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="https://twitter.com/lutterme" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white hover:text-ghana-red transition-colors text-white">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="https://instagram.com/lutterme" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white hover:text-ghana-red transition-colors text-white">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://youtube.com/lutterme" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white hover:text-ghana-red transition-colors text-white">
                <Youtube className="w-4 h-4" />
              </a>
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
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors cursor-pointer">About Us</a></li>
              <li><a href="mailto:hello@lutterme.gh?subject=Advertising%20with%20LUTTERME" className="text-gray-400 hover:text-white transition-colors">Advertise</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors cursor-pointer">Privacy Policy</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors cursor-pointer">Terms of Service</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white font-bold mb-4 uppercase text-xs tracking-widest">Newsletter</h4>
            <p className="text-sm text-gray-400 mb-4">Get the latest Ghana news delivered to your inbox daily.</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 bg-gray-800 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-ghana-yellow text-sm border border-gray-700"
              />
              <button className="bg-ghana-red text-white px-5 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors whitespace-nowrap">
                Subscribe
              </button>
            </div>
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
