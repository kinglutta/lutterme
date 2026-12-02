import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail, Send } from 'lucide-react';
import { makeId, writeJSON } from '../utils/storage';
import { SEOHead, defaultMeta } from '../services/seo';

const STORAGE_KEY = 'lutterme_contact_messages';

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  sentAt: string;
}

const ContactPage: React.FC = () => {
  const [params] = useSearchParams();
  const initialTopic = params.get('topic') || 'General enquiry';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(initialTopic);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    const entry: ContactMessage = {
      id: makeId('msg'),
      name: name.trim(),
      email: email.trim(),
      topic: topic.trim() || 'General enquiry',
      message: message.trim(),
      sentAt: new Date().toISOString(),
    };

    const previousRaw = localStorage.getItem(STORAGE_KEY);
    let previous: ContactMessage[] = [];
    if (previousRaw) {
      try {
        const parsed = JSON.parse(previousRaw);
        if (Array.isArray(parsed)) previous = parsed;
      } catch {
        previous = [];
      }
    }
    writeJSON(STORAGE_KEY, [entry, ...previous].slice(0, 20));
    setSent(true);
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <SEOHead
        title="Contact LUTTERME | Advertising, corrections and feedback"
        description="Reach the LUTTERME editorial and commercial desks for advertising, corrections, feedback or account help."
        path="/contact"
        image={defaultMeta.image}
        type="website"
      />
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-ghana-red hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to headlines
        </Link>

        <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-ghana-red/10 text-ghana-red">
            <Mail className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white">Contact LUTTERME</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Advertising, feedback, corrections or password help — send it here without leaving the app.
          </p>
        </div>

        {sent ? (
          <div className="rounded-2xl border border-ghana-green/30 bg-green-50 p-8 text-center dark:bg-green-900/20">
            <CheckCircle2 className="mx-auto mb-4 h-10 w-10 text-ghana-green" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Message saved</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-gray-600 dark:text-gray-400">
              Thanks {name}. Your {topic.toLowerCase()} is stored in this browser as part of the LUTTERME demo. No backend or email service is configured.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/" className="rounded-full bg-ghana-black px-5 py-2 text-sm font-semibold text-white hover:bg-gray-800">Read news</Link>
              <button
                type="button"
                onClick={() => { setSent(false); setMessage(''); }}
                className="rounded-full border border-gray-300 px-5 py-2 text-sm font-semibold text-gray-700 hover:bg-white dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                Send another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-8">
            <div className="grid gap-5 md:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-gray-700 dark:text-gray-200">Your name</span>
                <input
                  required
                  value={name}
                  onChange={event => setName(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 focus:border-ghana-red focus:outline-none focus:ring-2 focus:ring-ghana-red/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  placeholder="Kwame Mensah"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-gray-700 dark:text-gray-200">Email address</span>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 focus:border-ghana-red focus:outline-none focus:ring-2 focus:ring-ghana-red/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  placeholder="you@example.com"
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-gray-700 dark:text-gray-200">Topic</span>
              <select
                value={topic}
                onChange={event => setTopic(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 focus:border-ghana-red focus:outline-none focus:ring-2 focus:ring-ghana-red/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                {Array.from(new Set([initialTopic, 'General enquiry', 'Advertising', 'Correction', 'Password help', 'Writer application'])).map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-gray-700 dark:text-gray-200">Message</span>
              <textarea
                required
                minLength={10}
                rows={6}
                value={message}
                onChange={event => setMessage(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 focus:border-ghana-red focus:outline-none focus:ring-2 focus:ring-ghana-red/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                placeholder="Tell us what you need…"
              />
            </label>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-ghana-red px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-red-700"
            >
              <Send className="h-4 w-4" /> Send message
            </button>
            <p className="text-xs text-gray-400">Demo only — saved locally in this browser, not sent to a server.</p>
          </form>
        )}
      </div>
    </div>
  );
};

export default ContactPage;
