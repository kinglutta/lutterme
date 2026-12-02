/** Phase: Professional newsletter page for LUTTERME media house.
 *
 * Dedicated newsletter signup/landing page with SEO, category preferences,
 * and growth event tracking.
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2, Bell, Newspaper, Users } from 'lucide-react';
import { SEOHead, defaultMeta } from '../services/seo';
import { writeJSON } from '../utils/storage';
import { usePublisherGrowth } from '../services/publisherGrowth';

const NEWSLETTER_KEY = 'lutterme_newsletter_subscription';

interface NewsletterSubscription {
  email: string;
  name?: string;
  categories: string[];
  frequency: 'daily' | 'weekly';
  subscribedAt: string;
  active: boolean;
}

const ALL_CATEGORIES = ['News', 'World', 'Sports', 'Business', 'Entertainment', 'Lifestyle', 'Technology'];

const NewsletterPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const { recordGrowthEvent } = usePublisherGrowth();

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    const subscription: NewsletterSubscription = {
      email: email.trim(),
      name: name.trim() || undefined,
      categories: selectedCategories,
      frequency,
      subscribedAt: new Date().toISOString(),
      active: true,
    };

    try {
      const existingRaw = localStorage.getItem(NEWSLETTER_KEY);
      const existing: NewsletterSubscription[] = existingRaw ? JSON.parse(existingRaw) : [];
      const alreadySubscribed = existing.some(s => s.email === subscription.email);

      if (alreadySubscribed) {
        setError('This email is already subscribed to the LUTTERME newsletter.');
        return;
      }

      const updated = [subscription, ...existing].slice(0, 100);
      localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(updated));
      writeJSON(NEWSLETTER_KEY, updated);

      recordGrowthEvent('newsletter-signup', {
        email: subscription.email,
        frequency,
        categories: selectedCategories.length,
      });
      setSubmitted(true);
    } catch {
      setError('Unable to save subscription. Please try again.');
    }
  };

  const benefits = [
    {
      icon: <Bell className="w-5 h-5" />,
      title: 'Breaking Alerts',
      description: 'Never miss a breaking story from Ghana.',
    },
    {
      icon: <Newspaper className="w-5 h-5" />,
      title: 'Daily Digest',
      description: 'Top stories every morning.',
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: 'Community Voice',
      description: 'Join the conversation.',
    },
  ];

  return (
    <>
      <SEOHead
        title="LUTTERME Newsletter | Ghana's Daily Digest"
        description="Subscribe to the LUTTERME newsletter for daily Ghana news, sports, business, and entertainment delivered to your inbox."
        path="/newsletter"
        image={defaultMeta.image}
        type="website"
      />
      <div className="container mx-auto px-4 py-8 lg:py-12">
        {!submitted ? (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 md:p-12">
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-full bg-ghana-red/10 flex items-center justify-center mb-4">
                  <Newspaper className="w-8 h-8 text-ghana-red" />
                </div>
                <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-3">
                  Subscribe to the LUTTERME Newsletter
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Get Ghana's most trusted news, sports, business, and entertainment stories delivered
                  to your inbox. Credited publisher briefs, live media updates, and community
                  conversations — without leaving your inbox.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-lg p-4 text-sm text-rose-700 dark:text-rose-400">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Your Name (optional)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-4 py-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-yellow"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full px-4 py-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-yellow"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Delivery Frequency
                  </label>
                  <div className="flex gap-3">
                    <label className="flex items-center gap-2 cursor-pointer p-3 rounded-lg border bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-ghana-red transition-colors">
                      <input
                        type="radio"
                        name="frequency"
                        value="daily"
                        checked={frequency === 'daily'}
                        onChange={() => setFrequency('daily')}
                        className="text-ghana-red"
                      />
                      <span>Daily Digest</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer p-3 rounded-lg border bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-ghana-red transition-colors">
                      <input
                        type="radio"
                        name="frequency"
                        value="weekly"
                        checked={frequency === 'weekly'}
                        onChange={() => setFrequency('weekly')}
                        className="text-ghana-red"
                      />
                      <span>Weekly Roundup</span>
                    </label>
                  </div>
                </div>

                <div className="pt-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Interests
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ALL_CATEGORIES.map(cat => (
                      <label
                        key={cat}
                        className="cursor-pointer p-2.5 rounded-lg border text-sm transition-colors flex items-center gap-2"
                      >
                        <input
                          type="checkbox"
                          value={cat}
                          checked={selectedCategories.includes(cat)}
                          onChange={() => toggleCategory(cat)}
                          className="text-ghana-red"
                        />
                        {cat}
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-ghana-red text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-red-700 transition-colors flex justify-center items-center gap-2"
                >
                  <Mail className="w-5 h-5" />
                  Subscribe to Newsletter
                </button>
              </form>
            </div>

            <div className="mt-8 grid md:grid-cols-3 gap-6">
              {benefits.map(benefit => (
                <div
                  key={benefit.title}
                  className="p-6 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700"
                >
                  <div className="w-10 h-10 rounded-full bg-ghana-yellow/20 flex items-center justify-center mb-4 text-ghana-red">
                    {benefit.icon}
                  </div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2">{benefit.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-md mx-auto text-center py-12">
            <div className="w-16 h-16 rounded-full bg-ghana-green/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-ghana-green" />
            </div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-3">You're subscribed!</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Thank you {name || ''}, you'll now receive the LUTTERME newsletter.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/"
                className="bg-ghana-red text-white px-6 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                Return Home
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setEmail('');
                  setName('');
                  setSelectedCategories([]);
                }}
                className="border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-6 py-2 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Subscribe Another Email
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default NewsletterPage;
