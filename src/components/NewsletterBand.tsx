'use client';

import { useState } from 'react';
import { Mail, Check } from 'lucide-react';

export default function NewsletterBand({ title = 'Stay in the Loop', subtitle }: { title?: string; subtitle?: string }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setState('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      setState(res.ok ? 'done' : 'error');
      if (res.ok) setEmail('');
    } catch {
      setState('error');
    }
  };

  return (
    <section className="py-14 bg-[#E9DED2]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="w-14 h-14 mx-auto mb-4 bg-[#252525] rounded-full flex items-center justify-center">
          <Mail className="w-6 h-6 text-[#C5A88D]" />
        </div>
        <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#252525] mb-2">{title}</h2>
        <p className="text-gray-600 mb-6">
          {subtitle || 'Get the latest deals, new arrivals and style inspiration delivered to your inbox.'}
        </p>
        {state === 'done' ? (
          <div className="inline-flex items-center gap-2 bg-white/70 text-[#252525] px-6 py-3 rounded-lg font-medium">
            <Check className="w-5 h-5" /> Thanks for subscribing!
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address for newsletter"
              className="flex-1 px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#252525]"
            />
            <button
              type="submit"
              disabled={state === 'loading'}
              className="px-6 py-3 bg-[#252525] text-white rounded-lg font-medium hover:bg-[#1C1C1C] transition-colors disabled:opacity-50"
            >
              {state === 'loading' ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        )}
        {state === 'error' && (
          <p className="mt-3 text-sm text-red-600">Something went wrong. Please try again.</p>
        )}
      </div>
    </section>
  );
}
